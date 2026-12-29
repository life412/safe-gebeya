package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
)

type SubmitKYCInput struct {
	BankAccountName   string `json:"bank_account_name" binding:"required"`
	BankAccountNumber string `json:"bank_account_number" binding:"required"`
	BankCode          string `json:"bank_code" binding:"required"`
	DocumentURL       string `json:"document_url" binding:"required"`
}

func SubmitKYC(c *gin.Context) {
	sellerID := c.MustGet("userID").(string)

	var input SubmitKYCInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var kyc models.KYCProfile
	err := database.DB.Where("user_id = ?", sellerID).First(&kyc).Error

	if err == nil {
		// Update existing
		kyc.BankAccountName = input.BankAccountName
		kyc.BankAccountNumber = input.BankAccountNumber
		kyc.BankCode = input.BankCode
		kyc.DocumentURL = input.DocumentURL
		kyc.Status = models.KYCStatusPending // Resubmit requires re-verification
		
		if err := database.DB.Save(&kyc).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update KYC"})
			return
		}
	} else {
		// Create new
		kyc = models.KYCProfile{
			UserID:            sellerID,
			BankAccountName:   input.BankAccountName,
			BankAccountNumber: input.BankAccountNumber,
			BankCode:          input.BankCode,
			DocumentURL:       input.DocumentURL,
			Status:            models.KYCStatusPending,
		}
		if err := database.DB.Create(&kyc).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to submit KYC"})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "KYC details submitted successfully", "kyc": kyc})
}

func GetKYC(c *gin.Context) {
	sellerID := c.MustGet("userID").(string)

	var kyc models.KYCProfile
	if err := database.DB.Where("user_id = ?", sellerID).First(&kyc).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "KYC profile not found"})
		return
	}

	c.JSON(http.StatusOK, kyc)
}

// Helper function to check if seller KYC is verified
func IsSellerKYCVerified(sellerID string) bool {
	var kyc models.KYCProfile
	if err := database.DB.Where("user_id = ?", sellerID).First(&kyc).Error; err != nil {
		return false
	}
	return kyc.Status == models.KYCStatusVerified
}

func ExecuteKYCVerification(kycID string) error {
	var kyc models.KYCProfile
	if err := database.DB.Where("id = ?", kycID).First(&kyc).Error; err != nil {
		return err
	}

	kyc.Status = models.KYCStatusVerified
	return database.DB.Save(&kyc).Error
}

func VerifyKYC(c *gin.Context) {
	makerID := c.MustGet("userID").(string)
	kycID := c.Param("id")

	var kyc models.KYCProfile
	if err := database.DB.Where("id = ?", kycID).First(&kyc).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "KYC profile not found"})
		return
	}

	if kyc.Status == models.KYCStatusVerified {
		c.JSON(http.StatusBadRequest, gin.H{"error": "KYC is already verified"})
		return
	}

	var existing models.ApprovalRequest
	if err := database.DB.Where("action_type = ? AND target_id = ? AND status = ?",
		models.ApprovalActionKYCVerify, kycID, models.ApprovalStatusPending).First(&existing).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "A KYC verification proposal is already pending Checker approval"})
		return
	}

	var maker models.User
	database.DB.Select("phone").Where("id = ?", makerID).First(&maker)

	approval := models.ApprovalRequest{
		ActionType: models.ApprovalActionKYCVerify,
		TargetID:   kycID,
		Notes:      "Verify KYC for " + kyc.BankAccountName + " (" + kyc.BankCode + ")",
		MakerID:    makerID,
		MakerPhone: maker.Phone,
		Status:     models.ApprovalStatusPending,
	}

	if err := database.DB.Create(&approval).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to submit KYC approval request"})
		return
	}

	c.JSON(http.StatusAccepted, gin.H{
		"message":  "KYC verification submitted for Checker approval",
		"approval": approval,
	})
}

func ListKYCs(c *gin.Context) {
	status := c.Query("status")
	var kycs []models.KYCProfile

	query := database.DB.Order("created_at desc")
	if status != "" {
		query = query.Where("status = ?", status)
	}

	if err := query.Find(&kycs).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch KYC profiles"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"kycs": kycs})
}
