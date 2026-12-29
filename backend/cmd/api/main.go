package main

import (
	"log"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"golang.org/x/crypto/bcrypt"
	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
	"safe-gebeya/internal/routes"
	"safe-gebeya/internal/workers"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, relying on environment variables")
	}

	// Initialize database
	database.ConnectDB()

	// Auto migrate models
	database.AutoMigrate(
		&models.User{},
		&models.Wallet{},
		&models.KYCProfile{},
		&models.Product{},
		&models.EscrowTransaction{},
		&models.DisputeLog{},
		&models.AuditLog{},
		&models.Withdrawal{},
		&models.ApprovalRequest{},
	)

	// Seed default admin if configured
	seedAdmin()

	// Start background worker
	workers.StartAutoReleaseTimer()

	// Setup Gin router
	router := gin.Default()
	router.Use(corsMiddleware())
	router.Static("/uploads", "./uploads")
	routes.SetupRoutes(router)

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Server is running on port %s", port)
	if err := router.Run(":" + port); err != nil {
		log.Fatalf("Failed to run server: %v", err)
	}
}

func seedAdmin() {
	phone := os.Getenv("ADMIN_PHONE")
	password := os.Getenv("ADMIN_PASSWORD")
	if phone == "" || password == "" {
		return
	}

	var existing models.User
	if err := database.DB.Where("phone = ?", phone).First(&existing).Error; err == nil {
		if existing.Role == models.RoleAdmin {
			existing.Role = models.RoleSuperAdmin
			database.DB.Save(&existing)
		}
		return
	}

	hashed, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		log.Printf("Failed to hash admin password: %v", err)
		return
	}

	admin := models.User{
		Phone:           phone,
		PasswordHash:    string(hashed),
		Role:            models.RoleSuperAdmin,
		IsPhoneVerified: true,
	}

	tx := database.DB.Begin()
	if err := tx.Create(&admin).Error; err != nil {
		tx.Rollback()
		log.Printf("Failed to seed admin user: %v", err)
		return
	}
	if err := tx.Create(&models.Wallet{UserID: admin.ID}).Error; err != nil {
		tx.Rollback()
		log.Printf("Failed to seed admin wallet: %v", err)
		return
	}
	tx.Commit()
	log.Printf("Seeded admin user: %s", phone)
}

func corsMiddleware() gin.HandlerFunc {
	allowedOrigin := os.Getenv("FRONTEND_URL")
	if allowedOrigin == "" {
		allowedOrigin = "http://localhost:3000"
	}

	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", allowedOrigin)
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Authorization, x-starpay-signature")
		c.Header("Access-Control-Allow-Credentials", "true")

		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}
