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

func VerifyKYC(c *gin.Context) {
	kycID := c.Param("id")

	var kyc models.KYCProfile
	if err := database.DB.Where("id = ?", kycID).First(&kyc).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "KYC profile not found"})
		return
	}

	kyc.Status = models.KYCStatusVerified
	if err := database.DB.Save(&kyc).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update KYC status"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "KYC verified successfully"})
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
