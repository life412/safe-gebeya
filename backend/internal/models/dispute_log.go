package models

import (
	"time"
)

type DisputeStatus string

const (
	DisputeStatusOpen     DisputeStatus = "OPEN"
	DisputeStatusResolved DisputeStatus = "RESOLVED"
)

type ResolutionAction string

const (
	ResolutionReleaseToSupplier ResolutionAction = "RELEASE_TO_SUPPLIER"
	ResolutionRefundToBuyer     ResolutionAction = "REFUND_TO_BUYER"
	ResolutionSplit             ResolutionAction = "SPLIT_RESOLUTION"
)

type DisputeLog struct {
	ID                 string            `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TransactionID      string            `gorm:"type:uuid;not null;index" json:"transaction_id"`
	InitiatorID        string            `gorm:"type:uuid;not null" json:"initiator_id"`
	Reason             string            `gorm:"not null" json:"reason"`
	DisputeEvidenceURL string            `gorm:"not null" json:"dispute_evidence_url"`
	Status             DisputeStatus     `gorm:"type:varchar(20);default:'OPEN'" json:"status"`
	ResolutionAction   ResolutionAction  `gorm:"type:varchar(30)" json:"resolution_action,omitempty"`
	CreatedAt          time.Time         `json:"created_at"`
	UpdatedAt          time.Time         `json:"updated_at"`
}

type AuditLog struct {
	ID             string    `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	TransactionID  string    `gorm:"type:uuid;not null;index" json:"transaction_id"`
	AgentID        string    `gorm:"type:uuid;not null" json:"agent_id"`
	Action         string    `gorm:"not null" json:"action"`
	ReasoningNotes string    `json:"reasoning_notes"`
	Timestamp      time.Time `json:"timestamp"`
}
