package routes

import (
	"github.com/gin-gonic/gin"
	"safe-gebeya/internal/handlers"
	"safe-gebeya/internal/middleware"
)

func SetupRoutes(router *gin.Engine) {
	// Public routes
	api := router.Group("/api")
	{
		api.POST("/register", handlers.Register)
		api.POST("/login", handlers.Login)
		api.POST("/forgot-password/request", handlers.RequestPasswordReset)
		api.POST("/forgot-password/reset", handlers.ResetPassword)
		api.POST("/webhooks/starpay", handlers.HandleStarPayWebhook)
		
		// Public Product & Store routes
		api.GET("/products/:id", handlers.GetProduct)
		api.GET("/seller/store/:sellerId", handlers.GetSellerStore)
	}

	// Protected routes
	protected := router.Group("/api")
	protected.Use(middleware.AuthMiddleware())
	{
		protected.GET("/profile", handlers.GetProfile)
		protected.POST("/upload", handlers.UploadFile)
		
		// Seller Routes
		seller := protected.Group("")
		seller.Use(middleware.RoleMiddleware("SELLER"))
		{
			seller.POST("/seller/kyc", handlers.SubmitKYC)
			seller.GET("/seller/kyc", handlers.GetKYC)
			seller.POST("/products", handlers.CreateProduct)
			seller.PUT("/products/:id/status", handlers.UpdateProductStatus)
			seller.GET("/seller/products", handlers.ListSellerProducts)
			seller.GET("/seller/transactions", handlers.ListSellerTransactions)
			seller.GET("/seller/wallet", handlers.GetWallet)
			seller.POST("/seller/wallet/withdraw", handlers.WithdrawFunds)
			seller.POST("/escrow/:id/fulfill", handlers.FulfillOrder)
		}

		// Buyer Routes
		buyer := protected.Group("")
		buyer.Use(middleware.RoleMiddleware("BUYER"))
		{
			buyer.POST("/escrow/checkout", handlers.CreateEscrowTransaction)
			buyer.POST("/escrow/:id/confirm", handlers.ConfirmReceipt)
			buyer.POST("/escrow/:id/dispute", handlers.DisputeTransaction)
			buyer.GET("/buyer/transactions", handlers.ListBuyerTransactions)
		}

		// Escrow Routes (Accessible by both, handled in handler or need separate if strict)
		// For now, GET /escrow/:id is generic protected, but let's keep it protected without strict RoleMiddleware
		// so either buyer or seller can view it, and the handler enforces ownership.
		protected.GET("/escrow/:id", handlers.GetTransaction)

		// Admin & CSO Operational Routes (Maker)
		admin := protected.Group("/admin")
		admin.Use(middleware.RoleMiddleware("CSO", "ADMIN", "SUPER_ADMIN"))
		{
			admin.GET("/stats", handlers.GetPlatformStats)
			admin.GET("/kyc", handlers.ListKYCs)
			admin.POST("/kyc/:id/verify", handlers.VerifyKYC)
			admin.GET("/disputes", handlers.ListDisputes)
			admin.GET("/disputes/:id", handlers.GetDispute)
			admin.POST("/disputes/:id/resolve", handlers.ResolveDispute)
			admin.GET("/approvals", handlers.ListApprovalRequests)
		}

		// Super Admin Routes (Checker + CSO Access Management)
		superAdmin := protected.Group("/super-admin")
		superAdmin.Use(middleware.RoleMiddleware("SUPER_ADMIN", "ADMIN"))
		{
			superAdmin.POST("/approvals/:id/review", handlers.ReviewApprovalRequest)
			superAdmin.GET("/users", handlers.ListStaffUsers)
			superAdmin.POST("/csos", handlers.CreateOrGrantCSO)
			superAdmin.DELETE("/csos/:id", handlers.RevokeCSO)
		}
	}
}
