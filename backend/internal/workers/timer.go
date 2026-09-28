package workers

import (
	"log"
	"time"

	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
	"safe-gebeya/internal/services"
)

func StartAutoReleaseTimer() {
	ticker := time.NewTicker(1 * time.Minute)
	
	go func() {
		for {
			<-ticker.C
			processExpiredTimers()
		}
	}()
}

func processExpiredTimers() {
	var expiredTransactions []models.EscrowTransaction
	now := time.Now()

	// Find all DELIVERED transactions where auto_release_date has passed
	err := database.DB.Where("status = ? AND auto_release_date <= ?", models.StatusDelivered, now).Find(&expiredTransactions).Error
	if err != nil {
		log.Printf("Error fetching expired timers: %v", err)
		return
	}

	for _, tx := range expiredTransactions {
		log.Printf("Processing auto-release for transaction: %s", tx.ID)

		var kyc models.KYCProfile
		if err := database.DB.Where("user_id = ?", tx.SellerID).First(&kyc).Error; err != nil {
			log.Printf("Failed to fetch seller KYC for tx %s: %v", tx.ID, err)
			continue
		}

		if kyc.Status != models.KYCStatusVerified {
			log.Printf("Skipping auto-release for tx %s: seller KYC is not verified", tx.ID)
			continue
		}

		dbTx := database.DB.Begin()

		tx.Status = models.StatusReleased
		if err := dbTx.Save(&tx).Error; err != nil {
			dbTx.Rollback()
			log.Printf("Failed to update status for tx %s: %v", tx.ID, err)
			continue
		}

		if err := dbTx.Model(&models.Wallet{}).Where("user_id = ?", tx.SellerID).
			Updates(map[string]interface{}{
				"pending_balance":   database.DB.Raw("pending_balance - ?", tx.TotalAmount),
				"available_balance": database.DB.Raw("available_balance + ?", tx.TotalAmount),
			}).Error; err != nil {
			dbTx.Rollback()
			log.Printf("Failed to update wallet balances for tx %s: %v", tx.ID, err)
			continue
		}

		if err := services.RemitFunds(tx.TotalAmount, tx.Currency, tx.ID, kyc.BankAccountNumber, kyc.BankCode); err != nil {
			dbTx.Rollback()
			log.Printf("Remittance failed for tx %s: %v", tx.ID, err)
			continue
		}

		if err := dbTx.Commit().Error; err != nil {
			log.Printf("Failed to commit auto-release for tx %s: %v", tx.ID, err)
			continue
		}

		services.RecordAudit(tx.ID, "00000000-0000-0000-0000-000000000000", "AUTO_RELEASE", "24h inspection period expired; funds auto-released to seller")
		log.Printf("Successfully auto-released and remitted funds for tx %s", tx.ID)
	}
}
