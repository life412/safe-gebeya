package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
	"safe-gebeya/internal/services"
)

type CheckoutRequest struct {
	ProductID string `json:"product_id" binding:"required"`
}

func CreateEscrowTransaction(c *gin.Context) {
	userID := c.MustGet("userID").(string)

	var req CheckoutRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var product models.Product
	if err := database.DB.Where("id = ?", req.ProductID).First(&product).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Product not found"})
		return
	}

	if product.Status != models.ProductStatusActive {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Product is no longer available"})
		return
	}

	tx := models.EscrowTransaction{
		ProductID:   product.ID,
		BuyerID:     userID,
		SellerID:    product.SellerID,
		TotalAmount: product.Price,
		Currency:    "ETB",
		Status:      models.StatusPending,
	}

	if err := database.DB.Create(&tx).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create transaction"})
		return
	}

	// Call StarPay
	orderRes, err := services.CreateOrder(tx.TotalAmount, tx.Currency, tx.ID)
	if err != nil {
		// Just log or handle, we return transaction anyway
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to initiate payment", "details": err.Error()})
		return
	}

	tx.StarPayPaymentReference = &orderRes.Reference
	database.DB.Save(&tx)

	services.RecordAudit(tx.ID, userID, "CREATE_TRANSACTION", "Buyer initiated escrow checkout")

	c.JSON(http.StatusOK, gin.H{
		"transaction_id": tx.ID,
		"payment_url":    orderRes.PaymentURL,
	})
}

type FulfillRequest struct {
	DeliveryEvidenceURL string `json:"delivery_evidence_url" binding:"required"`
}

func FulfillOrder(c *gin.Context) {
	sellerID := c.MustGet("userID").(string)
	txID := c.Param("id")

	var req FulfillRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var tx models.EscrowTransaction
	if err := database.DB.Where("id = ? AND seller_id = ?", txID, sellerID).First(&tx).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found or unauthorized"})
		return
	}

	if tx.Status != models.StatusFundsSecured {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Order cannot be fulfilled at this state"})
		return
	}

	autoRelease := time.Now().Add(24 * time.Hour)
	tx.Status = models.StatusDelivered
	tx.DeliveryEvidenceURL = req.DeliveryEvidenceURL
	tx.AutoReleaseDate = &autoRelease

	if err := database.DB.Save(&tx).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fulfill order"})
		return
	}

	services.RecordAudit(tx.ID, sellerID, "FULFILL_ORDER", "Seller fulfilled order, awaiting buyer confirmation")

	c.JSON(http.StatusOK, gin.H{"message": "Order fulfilled. Awaiting buyer confirmation."})
}

func ConfirmReceipt(c *gin.Context) {
	buyerID := c.MustGet("userID").(string)
	txID := c.Param("id")

	var tx models.EscrowTransaction
	if err := database.DB.Where("id = ? AND buyer_id = ?", txID, buyerID).First(&tx).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found or unauthorized"})
		return
	}

	if tx.Status != models.StatusDelivered {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Order is not in delivered state"})
		return
	}

	// Find seller KYC for bank details
	var kyc models.KYCProfile
	if err := database.DB.Where("user_id = ?", tx.SellerID).First(&kyc).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Seller bank details not found"})
		return
	}

	if kyc.Status != models.KYCStatusVerified {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Seller KYC is not verified. Funds cannot be remitted yet."})
		return
	}

	dbTx := database.DB.Begin()

	tx.Status = models.StatusReleased
	if err := dbTx.Save(&tx).Error; err != nil {
		dbTx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update transaction status"})
		return
	}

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

	// Trigger StarPay Remittance
	err := services.RemitFunds(tx.TotalAmount, tx.Currency, tx.ID, kyc.BankAccountNumber, kyc.BankCode)
	if err != nil {
		dbTx.Rollback()
		// Log error, maybe queue for retry
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Funds released but remittance failed", "details": err.Error()})
		return
	}

	dbTx.Commit()

	services.RecordAudit(tx.ID, buyerID, "CONFIRM_RECEIPT", "Buyer confirmed receipt and funds released")

	c.JSON(http.StatusOK, gin.H{"message": "Receipt confirmed. Funds released to seller."})
}

type DisputeRequest struct {
	Reason             string `json:"reason" binding:"required"`
	DisputeEvidenceURL string `json:"dispute_evidence_url" binding:"required"`
}

func DisputeTransaction(c *gin.Context) {
	buyerID := c.MustGet("userID").(string)
	txID := c.Param("id")

	var req DisputeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var tx models.EscrowTransaction
	if err := database.DB.Where("id = ? AND buyer_id = ?", txID, buyerID).First(&tx).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found or unauthorized"})
		return
	}

	if tx.Status != models.StatusDelivered {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Cannot dispute. Order is not in a deliverable/inspection state."})
		return
	}

	tx.Status = models.StatusDisputed
	
	// Create Dispute Log
	dispute := models.DisputeLog{
		TransactionID:      tx.ID,
		InitiatorID:        buyerID,
		Reason:             req.Reason,
		DisputeEvidenceURL: req.DisputeEvidenceURL,
		Status:             models.DisputeStatusOpen,
	}

	dbTx := database.DB.Begin()
	if err := dbTx.Save(&tx).Error; err != nil {
		dbTx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update transaction"})
		return
	}

	if err := dbTx.Create(&dispute).Error; err != nil {
		dbTx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create dispute record"})
		return
	}

	dbTx.Commit()

	services.RecordAudit(tx.ID, buyerID, "DISPUTE_TRANSACTION", "Buyer opened a dispute. Timer frozen.")

	c.JSON(http.StatusOK, gin.H{"message": "Transaction disputed. Timer frozen."})
}

func GetTransaction(c *gin.Context) {
	userID := c.MustGet("userID").(string)
	txID := c.Param("id")

	var tx models.EscrowTransaction
	if err := database.DB.Where("id = ? AND (buyer_id = ? OR seller_id = ?)", txID, userID, userID).First(&tx).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found or unauthorized"})
		return
	}

	res := gin.H{"transaction": tx}

	var product models.Product
	if err := database.DB.Where("id = ?", tx.ProductID).First(&product).Error; err == nil {
		res["product"] = product
	}

	var dispute models.DisputeLog
	if err := database.DB.Where("transaction_id = ?", tx.ID).Order("created_at desc").First(&dispute).Error; err == nil {
		res["dispute"] = dispute
	}

	c.JSON(http.StatusOK, res)
}

func ListSellerTransactions(c *gin.Context) {
	sellerID := c.MustGet("userID").(string)

	var transactions []models.EscrowTransaction
	if err := database.DB.Where("seller_id = ?", sellerID).Order("created_at desc").Find(&transactions).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch transactions"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"transactions": transactions})
}

func ListBuyerTransactions(c *gin.Context) {
	buyerID := c.MustGet("userID").(string)

	var transactions []models.EscrowTransaction
	if err := database.DB.Where("buyer_id = ?", buyerID).Order("created_at desc").Find(&transactions).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch transactions"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"transactions": transactions})
}
