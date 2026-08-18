package models

import (
	"time"
)

type Withdrawal struct {
	ID          string    `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	UserID      string    `gorm:"type:uuid;not null;index" json:"user_id"`
	Amount      float64   `gorm:"type:decimal(10,2);not null" json:"amount"`
	PayoutLabel string    `gorm:"not null" json:"payout_label"`
	Status      string    `gorm:"type:varchar(20);default:'COMPLETED'" json:"status"`
	CreatedAt   time.Time `json:"created_at"`
}
