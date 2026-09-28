package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
	"safe-gebeya/internal/services"
)

func ListDisputes(c *gin.Context) {
	// Assuming admin auth middleware checked role already
	var disputes []models.DisputeLog
	if err := database.DB.Order("created_at desc").Find(&disputes).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch disputes"})
		return
	}

	type DisputeWithAmount struct {
		models.DisputeLog
		Amount float64 `json:"amount"`
	}

	enriched := make([]DisputeWithAmount, 0, len(disputes))
	for _, d := range disputes {
		var tx models.EscrowTransaction
		var amount float64
		if err := database.DB.Select("total_amount").Where("id = ?", d.TransactionID).First(&tx).Error; err == nil {
			amount = tx.TotalAmount
		}
		enriched = append(enriched, DisputeWithAmount{
			DisputeLog: d,
			Amount:     amount,
		})
	}

	c.JSON(http.StatusOK, gin.H{"disputes": enriched})
}

func GetDispute(c *gin.Context) {
	disputeID := c.Param("id")

	var dispute models.DisputeLog
	if err := database.DB.Where("id = ?", disputeID).First(&dispute).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Dispute not found"})
		return
	}

	var tx models.EscrowTransaction
	database.DB.Where("id = ?", dispute.TransactionID).First(&tx)

	var buyer models.User
	database.DB.Select("id, phone").Where("id = ?", tx.BuyerID).First(&buyer)

	var seller models.User
	database.DB.Select("id, phone").Where("id = ?", tx.SellerID).First(&seller)

	var product models.Product
	database.DB.Select("id, name, price").Where("id = ?", tx.ProductID).First(&product)

	c.JSON(http.StatusOK, gin.H{
		"dispute":      dispute,
		"transaction":  tx,
		"buyer_phone":  buyer.Phone,
		"seller_phone": seller.Phone,
		"product":      product,
	})
}

type ResolveDisputeInput struct {
	Action models.ResolutionAction `json:"action" binding:"required"`
	Notes  string                  `json:"notes" binding:"required"`
}

func ResolveDispute(c *gin.Context) {
	adminID := c.MustGet("userID").(string)
	disputeID := c.Param("id")

	var input ResolveDisputeInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var dispute models.DisputeLog
	if err := database.DB.Where("id = ?", disputeID).First(&dispute).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Dispute not found"})
		return
	}

	if dispute.Status == models.DisputeStatusResolved {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Dispute already resolved"})
		return
	}

	var tx models.EscrowTransaction
	if err := database.DB.Where("id = ?", dispute.TransactionID).First(&tx).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Transaction not found"})
		return
	}

	dbTx := database.DB.Begin()

	dispute.Status = models.DisputeStatusResolved
	dispute.ResolutionAction = input.Action
	if err := dbTx.Save(&dispute).Error; err != nil {
		dbTx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update dispute status"})
		return
	}

	switch input.Action {
	case models.ResolutionReleaseToSupplier:
		tx.Status = models.StatusReleased
		
		// Update Wallet: Move from Pending to Available
		if err := dbTx.Model(&models.Wallet{}).Where("user_id = ?", tx.SellerID).
			Updates(map[string]interface{}{
				"pending_balance":   database.DB.Raw("pending_balance - ?", tx.TotalAmount),
				"available_balance": database.DB.Raw("available_balance + ?", tx.TotalAmount),
			}).Error; err != nil {
			dbTx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update wallet balances"})
			return
		}

		// Look up KYC
		var kyc models.KYCProfile
		if err := dbTx.Where("user_id = ?", tx.SellerID).First(&kyc).Error; err != nil || kyc.Status != models.KYCStatusVerified {
			dbTx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Seller KYC is not verified, cannot remit funds"})
			return
		}
		
		err := services.RemitFunds(tx.TotalAmount, tx.Currency, tx.ID, kyc.BankAccountNumber, kyc.BankCode)
		if err != nil {
			dbTx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Remittance failed", "details": err.Error()})
			return
		}

	case models.ResolutionRefundToBuyer:
		tx.Status = models.StatusRefunded
		
		// Update Wallet: Decrease Pending
		if err := dbTx.Model(&models.Wallet{}).Where("user_id = ?", tx.SellerID).
			UpdateColumn("pending_balance", database.DB.Raw("pending_balance - ?", tx.TotalAmount)).Error; err != nil {
			dbTx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update wallet balances"})
			return
		}

		err := services.RefundOrder(tx.TotalAmount, tx.Currency, tx.ID)
		if err != nil {
			dbTx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Refund failed", "details": err.Error()})
			return
		}

	case models.ResolutionSplit:
		tx.Status = models.StatusSplit
		
		halfAmount := tx.TotalAmount / 2.0

		// Update Wallet: 50% moves to available, 50% simply removed from pending (refunded)
		if err := dbTx.Model(&models.Wallet{}).Where("user_id = ?", tx.SellerID).
			Updates(map[string]interface{}{
				"pending_balance":   database.DB.Raw("pending_balance - ?", tx.TotalAmount),
				"available_balance": database.DB.Raw("available_balance + ?", halfAmount),
			}).Error; err != nil {
			dbTx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update wallet balances for split"})
			return
		}

		// Refund 50% to buyer
		err := services.RefundOrder(halfAmount, tx.Currency, tx.ID)
		if err != nil {
			dbTx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Partial refund failed", "details": err.Error()})
			return
		}

		// Remit 50% to seller (requires KYC)
		var kyc models.KYCProfile
		if err := dbTx.Where("user_id = ?", tx.SellerID).First(&kyc).Error; err != nil || kyc.Status != models.KYCStatusVerified {
			dbTx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Seller KYC is not verified, cannot remit split funds"})
			return
		}
		
		err = services.RemitFunds(halfAmount, tx.Currency, tx.ID, kyc.BankAccountNumber, kyc.BankCode)
		if err != nil {
			dbTx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Partial remittance failed", "details": err.Error()})
			return
		}
	default:
		dbTx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid resolution action"})
		return
	}

	if err := dbTx.Save(&tx).Error; err != nil {
		dbTx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update transaction status"})
		return
	}

	dbTx.Commit()

	// Audit Log
	services.RecordAudit(tx.ID, adminID, string(input.Action), input.Notes)

	c.JSON(http.StatusOK, gin.H{"message": "Dispute resolved successfully", "dispute": dispute})
}
