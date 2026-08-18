package models

import (
	"time"
)

type TransactionStatus string

const (
	StatusPending      TransactionStatus = "PENDING"
	StatusFundsSecured TransactionStatus = "FUNDS_SECURED"
	StatusDelivered    TransactionStatus = "DELIVERED"
	StatusReleased     TransactionStatus = "RELEASED"
	StatusDisputed     TransactionStatus = "DISPUTED"
	StatusRefunded     TransactionStatus = "REFUNDED"
	StatusSplit        TransactionStatus = "SPLIT"
)

type EscrowTransaction struct {
	ID                      string            `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	ProductID               string            `gorm:"type:uuid;not null;index" json:"product_id"`
	BuyerID                 string            `gorm:"type:uuid;not null;index" json:"buyer_id"`
	SellerID                string            `gorm:"type:uuid;not null;index" json:"seller_id"`
	TotalAmount             float64           `gorm:"type:decimal(10,2);not null" json:"total_amount"`
	Currency                string            `gorm:"type:varchar(3);default:'ETB'" json:"currency"`
	Status                  TransactionStatus `gorm:"type:varchar(30);default:'PENDING'" json:"status"`
	StarPayPaymentReference *string           `gorm:"uniqueIndex" json:"starpay_payment_reference"`
	WebhookIdempotencyKey   *string           `gorm:"uniqueIndex" json:"webhook_idempotency_key"`
	DeliveryEvidenceURL     string            `json:"delivery_evidence_url"`
	AutoReleaseDate         *time.Time        `json:"auto_release_date"`
	CreatedAt               time.Time         `json:"created_at"`
	UpdatedAt               time.Time         `json:"updated_at"`
}
