package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
	"safe-gebeya/internal/services"
)

func GetWallet(c *gin.Context) {
	sellerID := c.MustGet("userID").(string)

	var wallet models.Wallet
	if err := database.DB.Where("user_id = ?", sellerID).First(&wallet).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Wallet not found"})
		return
	}

	var withdrawals []models.Withdrawal
	database.DB.Where("user_id = ?", sellerID).Order("created_at desc").Limit(20).Find(&withdrawals)

	var kyc models.KYCProfile
	hasKYC := database.DB.Where("user_id = ?", sellerID).First(&kyc).Error == nil

	var kycData interface{}
	if hasKYC {
		kycData = gin.H{
			"status":              kyc.Status,
			"bank_code":           kyc.BankCode,
			"bank_account_name":   kyc.BankAccountName,
			"bank_account_number": kyc.BankAccountNumber,
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"wallet":      wallet,
		"withdrawals": withdrawals,
		"kyc":         kycData,
	})
}

type WithdrawRequest struct {
	Amount      float64 `json:"amount" binding:"required,gt=0"`
	PayoutLabel string  `json:"payout_label"`
}

func WithdrawFunds(c *gin.Context) {
	sellerID := c.MustGet("userID").(string)

	var req WithdrawRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var kyc models.KYCProfile
	if err := database.DB.Where("user_id = ?", sellerID).First(&kyc).Error; err != nil || kyc.Status != models.KYCStatusVerified {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Verified KYC is required before withdrawing funds"})
		return
	}

	dbTx := database.DB.Begin()

	var wallet models.Wallet
	if err := dbTx.Where("user_id = ?", sellerID).First(&wallet).Error; err != nil {
		dbTx.Rollback()
		c.JSON(http.StatusNotFound, gin.H{"error": "Wallet not found"})
		return
	}

	if req.Amount > wallet.AvailableBalance {
		dbTx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"error": "Insufficient available balance"})
		return
	}

	if err := dbTx.Model(&models.Wallet{}).Where("user_id = ?", sellerID).
		UpdateColumn("available_balance", database.DB.Raw("available_balance - ?", req.Amount)).Error; err != nil {
		dbTx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update wallet balance"})
		return
	}

	payoutLabel := req.PayoutLabel
	if payoutLabel == "" {
		payoutLabel = kyc.BankCode + " - " + kyc.BankAccountNumber
	}

	withdrawal := models.Withdrawal{
		UserID:      sellerID,
		Amount:      req.Amount,
		PayoutLabel: payoutLabel,
		Status:      "COMPLETED",
	}

	if err := dbTx.Create(&withdrawal).Error; err != nil {
		dbTx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to record withdrawal"})
		return
	}

	if err := services.RemitFunds(req.Amount, "ETB", withdrawal.ID, kyc.BankAccountNumber, kyc.BankCode); err != nil {
		dbTx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Withdrawal remittance failed", "details": err.Error()})
		return
	}

	dbTx.Commit()

	database.DB.Where("user_id = ?", sellerID).First(&wallet)
	c.JSON(http.StatusOK, gin.H{
		"message":    "Withdrawal initiated successfully",
		"withdrawal": withdrawal,
		"wallet":     wallet,
	})
}
