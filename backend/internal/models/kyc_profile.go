package models

import (
	"time"
)

type KYCStatus string

const (
	KYCStatusPending  KYCStatus = "PENDING"
	KYCStatusVerified KYCStatus = "VERIFIED"
	KYCStatusRejected KYCStatus = "REJECTED"
)

type KYCProfile struct {
	ID                string    `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	UserID            string    `gorm:"type:uuid;uniqueIndex" json:"user_id"`
	DocumentURL       string    `gorm:"not null" json:"document_url"`
	BankAccountName   string    `gorm:"not null" json:"bank_account_name"`
	BankAccountNumber string    `gorm:"not null" json:"bank_account_number"`
	BankCode          string    `gorm:"not null" json:"bank_code"`
	Status            KYCStatus `gorm:"type:varchar(20);default:'PENDING'" json:"status"`
	RejectionReason   string    `json:"rejection_reason,omitempty"`
	VerifiedAt        *time.Time `json:"verified_at,omitempty"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}
