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
	makerID := c.MustGet("userID").(string)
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

	var existing models.ApprovalRequest
	if err := database.DB.Where("action_type = ? AND target_id = ? AND status = ?",
		models.ApprovalActionDisputeResolve, disputeID, models.ApprovalStatusPending).First(&existing).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "A resolution proposal for this dispute is already pending Checker approval"})
		return
	}

	var maker models.User
	database.DB.Select("phone").Where("id = ?", makerID).First(&maker)

	approval := models.ApprovalRequest{
		ActionType:       models.ApprovalActionDisputeResolve,
		TargetID:         disputeID,
		ResolutionAction: string(input.Action),
		Notes:            input.Notes,
		MakerID:          makerID,
		MakerPhone:       maker.Phone,
		Status:           models.ApprovalStatusPending,
	}

	if err := database.DB.Create(&approval).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to submit dispute resolution proposal"})
		return
	}

	c.JSON(http.StatusAccepted, gin.H{
		"message":  "Dispute resolution submitted for Checker approval",
		"approval": approval,
	})
}

func ExecuteDisputeResolution(disputeID, adminID string, action models.ResolutionAction, notes string) (int, string, *models.DisputeLog) {
	var dispute models.DisputeLog
	if err := database.DB.Where("id = ?", disputeID).First(&dispute).Error; err != nil {
		return http.StatusNotFound, "Dispute not found", nil
	}

	if dispute.Status == models.DisputeStatusResolved {
		return http.StatusBadRequest, "Dispute already resolved", nil
	}

	var tx models.EscrowTransaction
	if err := database.DB.Where("id = ?", dispute.TransactionID).First(&tx).Error; err != nil {
		return http.StatusInternalServerError, "Transaction not found", nil
	}

	dbTx := database.DB.Begin()

	dispute.Status = models.DisputeStatusResolved
	dispute.ResolutionAction = action
	if err := dbTx.Save(&dispute).Error; err != nil {
		dbTx.Rollback()
		return http.StatusInternalServerError, "Failed to update dispute status", nil
	}

	switch action {
	case models.ResolutionReleaseToSupplier:
		tx.Status = models.StatusReleased

		if err := dbTx.Model(&models.Wallet{}).Where("user_id = ?", tx.SellerID).
			Updates(map[string]interface{}{
				"pending_balance":   database.DB.Raw("pending_balance - ?", tx.TotalAmount),
				"available_balance": database.DB.Raw("available_balance + ?", tx.TotalAmount),
			}).Error; err != nil {
			dbTx.Rollback()
			return http.StatusInternalServerError, "Failed to update wallet balances", nil
		}

		var kyc models.KYCProfile
		if err := dbTx.Where("user_id = ?", tx.SellerID).First(&kyc).Error; err != nil || kyc.Status != models.KYCStatusVerified {
			dbTx.Rollback()
			return http.StatusBadRequest, "Seller KYC is not verified, cannot remit funds", nil
		}

		if err := services.RemitFunds(tx.TotalAmount, tx.Currency, tx.ID, kyc.BankAccountNumber, kyc.BankCode); err != nil {
			dbTx.Rollback()
			return http.StatusInternalServerError, "Remittance failed: " + err.Error(), nil
		}

	case models.ResolutionRefundToBuyer:
		tx.Status = models.StatusRefunded

		if err := dbTx.Model(&models.Wallet{}).Where("user_id = ?", tx.SellerID).
			UpdateColumn("pending_balance", database.DB.Raw("pending_balance - ?", tx.TotalAmount)).Error; err != nil {
			dbTx.Rollback()
			return http.StatusInternalServerError, "Failed to update wallet balances", nil
		}

		if err := services.RefundOrder(tx.TotalAmount, tx.Currency, tx.ID); err != nil {
			dbTx.Rollback()
			return http.StatusInternalServerError, "Refund failed: " + err.Error(), nil
		}

	case models.ResolutionSplit:
		tx.Status = models.StatusSplit

		halfAmount := tx.TotalAmount / 2.0

		if err := dbTx.Model(&models.Wallet{}).Where("user_id = ?", tx.SellerID).
			Updates(map[string]interface{}{
				"pending_balance":   database.DB.Raw("pending_balance - ?", tx.TotalAmount),
				"available_balance": database.DB.Raw("available_balance + ?", halfAmount),
			}).Error; err != nil {
			dbTx.Rollback()
			return http.StatusInternalServerError, "Failed to update wallet balances for split", nil
		}

		if err := services.RefundOrder(halfAmount, tx.Currency, tx.ID); err != nil {
			dbTx.Rollback()
			return http.StatusInternalServerError, "Partial refund failed: " + err.Error(), nil
		}

		var kyc models.KYCProfile
		if err := dbTx.Where("user_id = ?", tx.SellerID).First(&kyc).Error; err != nil || kyc.Status != models.KYCStatusVerified {
			dbTx.Rollback()
			return http.StatusBadRequest, "Seller KYC is not verified, cannot remit split funds", nil
		}

		if err := services.RemitFunds(halfAmount, tx.Currency, tx.ID, kyc.BankAccountNumber, kyc.BankCode); err != nil {
			dbTx.Rollback()
			return http.StatusInternalServerError, "Partial remittance failed: " + err.Error(), nil
		}
	default:
		dbTx.Rollback()
		return http.StatusBadRequest, "Invalid resolution action", nil
	}

	if err := dbTx.Save(&tx).Error; err != nil {
		dbTx.Rollback()
		return http.StatusInternalServerError, "Failed to update transaction status", nil
	}

	dbTx.Commit()

	services.RecordAudit(tx.ID, adminID, string(action), notes)

	return http.StatusOK, "Dispute resolved successfully", &dispute
}
