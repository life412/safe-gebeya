package handlers

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
)

func GetPlatformStats(c *gin.Context) {
	var totalUsers, totalBuyers, totalSellers, totalCSOs int64
	var pendingKYC, openDisputes, totalDisputes, pendingApprovals int64

	database.DB.Model(&models.User{}).Count(&totalUsers)
	database.DB.Model(&models.User{}).Where("role = ?", models.RoleBuyer).Count(&totalBuyers)
	database.DB.Model(&models.User{}).Where("role = ?", models.RoleSeller).Count(&totalSellers)
	database.DB.Model(&models.User{}).Where("role = ?", models.RoleCSO).Count(&totalCSOs)

	database.DB.Model(&models.KYCProfile{}).Where("status = ?", models.KYCStatusPending).Count(&pendingKYC)
	database.DB.Model(&models.DisputeLog{}).Where("status = ?", models.DisputeStatusOpen).Count(&openDisputes)
	database.DB.Model(&models.DisputeLog{}).Count(&totalDisputes)
	database.DB.Model(&models.ApprovalRequest{}).Where("status = ?", models.ApprovalStatusPending).Count(&pendingApprovals)

	c.JSON(http.StatusOK, gin.H{
		"total_users":       totalUsers,
		"total_buyers":      totalBuyers,
		"total_sellers":     totalSellers,
		"total_csos":        totalCSOs,
		"pending_kyc":       pendingKYC,
		"open_disputes":     openDisputes,
		"total_disputes":    totalDisputes,
		"pending_approvals": pendingApprovals,
	})
}

func ListApprovalRequests(c *gin.Context) {
	var approvals []models.ApprovalRequest
	if err := database.DB.Order("created_at desc").Find(&approvals).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch approval requests"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"approvals": approvals})
}

type ReviewApprovalInput struct {
	Decision        string `json:"decision" binding:"required,oneof=APPROVE REJECT"`
	RejectionReason string `json:"rejection_reason"`
}

func ReviewApprovalRequest(c *gin.Context) {
	checkerID := c.MustGet("userID").(string)
	approvalID := c.Param("id")

	var input ReviewApprovalInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var approval models.ApprovalRequest
	if err := database.DB.Where("id = ?", approvalID).First(&approval).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Approval request not found"})
		return
	}

	if approval.Status != models.ApprovalStatusPending {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Approval request has already been reviewed"})
		return
	}

	if approval.MakerID == checkerID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Maker-Checker violation: you cannot approve your own request"})
		return
	}

	var checker models.User
	database.DB.Select("phone").Where("id = ?", checkerID).First(&checker)

	if input.Decision == "REJECT" {
		approval.Status = models.ApprovalStatusRejected
		approval.CheckerID = &checkerID
		approval.CheckerPhone = checker.Phone
		approval.RejectionReason = input.RejectionReason
		if err := database.DB.Save(&approval).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to reject request"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "Request rejected", "approval": approval})
		return
	}

	// APPROVE -> Execute the underlying action
	switch approval.ActionType {
	case models.ApprovalActionKYCVerify:
		if err := ExecuteKYCVerification(approval.TargetID); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify KYC: " + err.Error()})
			return
		}
	case models.ApprovalActionDisputeResolve:
		statusCode, msg, _ := ExecuteDisputeResolution(
			approval.TargetID,
			checkerID,
			models.ResolutionAction(approval.ResolutionAction),
			approval.Notes+" (Maker: "+approval.MakerPhone+", Checker: "+checker.Phone+")",
		)
		if statusCode >= 400 {
			c.JSON(statusCode, gin.H{"error": msg})
			return
		}
	default:
		c.JSON(http.StatusBadRequest, gin.H{"error": "Unsupported approval action type"})
		return
	}

	approval.Status = models.ApprovalStatusApproved
	approval.CheckerID = &checkerID
	approval.CheckerPhone = checker.Phone
	if err := database.DB.Save(&approval).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Action executed but failed to update approval status"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Approved and executed successfully", "approval": approval})
}

func ListStaffUsers(c *gin.Context) {
	var csos []models.User
	database.DB.Where("role = ?", models.RoleCSO).Order("created_at desc").Find(&csos)

	c.JSON(http.StatusOK, gin.H{"csos": csos})
}

type CreateCSOInput struct {
	Phone    string `json:"phone" binding:"required"`
	Password string `json:"password" binding:"omitempty,min=6"`
}

func CreateOrGrantCSO(c *gin.Context) {
	var input CreateCSOInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	phone := strings.TrimSpace(input.Phone)
	var existing models.User
	if err := database.DB.Where("phone = ?", phone).First(&existing).Error; err == nil {
		if existing.Role == models.RoleSuperAdmin {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Cannot demote a Super Admin"})
			return
		}
		existing.Role = models.RoleCSO
		if err := database.DB.Save(&existing).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to grant CSO role"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "Existing user granted CSO access", "user": existing})
		return
	}

	if len(input.Password) < 6 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Password (min 6 chars) is required for new CSO accounts"})
		return
	}

	hashed, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	user := models.User{
		Phone:           phone,
		PasswordHash:    string(hashed),
		Role:            models.RoleCSO,
		IsPhoneVerified: true,
	}

	tx := database.DB.Begin()
	if err := tx.Create(&user).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create CSO account"})
		return
	}
	if err := tx.Create(&models.Wallet{UserID: user.ID}).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create CSO wallet"})
		return
	}
	tx.Commit()

	c.JSON(http.StatusCreated, gin.H{"message": "CSO account created", "user": user})
}

func RevokeCSO(c *gin.Context) {
	id := c.Param("id")
	var user models.User
	if err := database.DB.Where("id = ? AND role = ?", id, models.RoleCSO).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "CSO user not found"})
		return
	}

	user.Role = models.RoleBuyer
	if err := database.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to revoke CSO role"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "CSO access revoked"})
}
