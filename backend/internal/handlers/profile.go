package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
)

func GetProfile(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var user models.User
	// Preload Wallet
	if err := database.DB.Preload("Wallet").Where("id = ?", userID).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	// Get KYC Status (if exists)
	var kyc models.KYCProfile
	database.DB.Where("user_id = ?", userID).First(&kyc)

	c.JSON(http.StatusOK, gin.H{
		"user": gin.H{
			"id":                user.ID,
			"phone":             user.Phone,
			"role":              user.Role,
			"is_phone_verified": user.IsPhoneVerified,
			"wallet":            user.Wallet,
		},
		"kyc_status": kyc.Status, // Will be empty string if not found, but we can manage that later
	})
}
