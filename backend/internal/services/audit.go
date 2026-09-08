package services

import (
	"time"

	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
)

func RecordAudit(transactionID string, agentID string, action string, notes string) error {
	audit := models.AuditLog{
		TransactionID:  transactionID,
		AgentID:        agentID,
		Action:         action,
		ReasoningNotes: notes,
		Timestamp:      time.Now(),
	}

	return database.DB.Create(&audit).Error
}
