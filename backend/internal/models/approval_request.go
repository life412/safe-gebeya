package models

import (
	"time"
)

type ApprovalActionType string

const (
	ApprovalActionKYCVerify      ApprovalActionType = "KYC_VERIFY"
	ApprovalActionDisputeResolve ApprovalActionType = "DISPUTE_RESOLVE"
)

type ApprovalStatus string

const (
	ApprovalStatusPending  ApprovalStatus = "PENDING"
	ApprovalStatusApproved ApprovalStatus = "APPROVED"
	ApprovalStatusRejected ApprovalStatus = "REJECTED"
)

type ApprovalRequest struct {
	ID               string             `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	ActionType       ApprovalActionType `gorm:"type:varchar(30);not null" json:"action_type"`
	TargetID         string             `gorm:"type:uuid;not null;index" json:"target_id"`
	ResolutionAction string             `gorm:"type:varchar(40)" json:"resolution_action,omitempty"`
	Notes            string             `json:"notes,omitempty"`
	MakerID          string             `gorm:"type:uuid;not null" json:"maker_id"`
	MakerPhone       string             `json:"maker_phone"`
	CheckerID        *string            `gorm:"type:uuid" json:"checker_id,omitempty"`
	CheckerPhone     string             `json:"checker_phone,omitempty"`
	Status           ApprovalStatus     `gorm:"type:varchar(20);default:'PENDING'" json:"status"`
	RejectionReason  string             `json:"rejection_reason,omitempty"`
	CreatedAt        time.Time          `json:"created_at"`
	UpdatedAt        time.Time          `json:"updated_at"`
}
