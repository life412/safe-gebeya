package handlers

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
)

type WebhookPayload struct {
	TransactionID string  `json:"transaction_id"`
	PaymentStatus string  `json:"payment_status"`
	Amount        float64 `json:"amount"`
	EventID       string  `json:"event_id"` // Idempotency key
}

func verifyHMACSHA256(payload []byte, signatureHeader string) bool {
	secret := os.Getenv("STARPAY_WEBHOOK_SECRET")
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(payload)
	expectedMAC := mac.Sum(nil)

	signatureBytes, err := hex.DecodeString(signatureHeader)
	if err != nil {
		return false
	}

	return hmac.Equal(signatureBytes, expectedMAC)
}

func HandleStarPayWebhook(c *gin.Context) {
	payloadBytes, err := io.ReadAll(c.Request.Body)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Cannot read body"})
		return
	}

	signature := c.GetHeader("x-starpay-signature")
	if signature == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Missing signature"})
		return
	}

	if os.Getenv("MOCK_STARPAY") != "true" && !verifyHMACSHA256(payloadBytes, signature) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid signature"})
		return
	}

	var payload WebhookPayload
	if err := json.Unmarshal(payloadBytes, &payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON"})
		return
	}

	// 1. Idempotency Check
	var existing models.EscrowTransaction
	if err := database.DB.Where("webhook_idempotency_key = ?", payload.EventID).First(&existing).Error; err == nil {
		// Already processed
		c.JSON(http.StatusOK, gin.H{"message": "Webhook already processed"})
		return
	}

	// 2. Transaction Check
	var tx models.EscrowTransaction
	if err := database.DB.Where("id = ?", payload.TransactionID).First(&tx).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found"})
		return
	}

	// 3. Amount Validation
	if tx.TotalAmount != payload.Amount {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Amount mismatch"})
		return
	}

	// 4. Update Status if successful payment
	if payload.PaymentStatus == "SUCCESS" {
		dbTx := database.DB.Begin()

		tx.Status = models.StatusFundsSecured
		tx.WebhookIdempotencyKey = &payload.EventID
		
		if err := dbTx.Save(&tx).Error; err != nil {
			dbTx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update transaction"})
			return
		}

		// Update Seller's Wallet (Increase Pending Balance)
		if err := dbTx.Model(&models.Wallet{}).Where("user_id = ?", tx.SellerID).
			UpdateColumn("pending_balance", database.DB.Raw("pending_balance + ?", tx.TotalAmount)).Error; err != nil {
			dbTx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update seller wallet"})
			return
		}

		dbTx.Commit()
	}

	c.JSON(http.StatusOK, gin.H{"message": "Webhook processed successfully"})
}
