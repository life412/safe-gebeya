package models

import (
	"time"
)

type Role string

const (
	RoleBuyer      Role = "BUYER"
	RoleSeller     Role = "SELLER"
	RoleCSO        Role = "CSO"
	RoleAdmin      Role = "ADMIN"
	RoleSuperAdmin Role = "SUPER_ADMIN"
)

type User struct {
	ID              string    `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	Phone           string    `gorm:"uniqueIndex;not null" json:"phone"`
	PasswordHash    string    `gorm:"not null" json:"-"`
	Role            Role      `gorm:"type:varchar(20);not null;default:'BUYER'" json:"role"`
	IsPhoneVerified bool      `gorm:"default:false" json:"is_phone_verified"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
	Wallet          Wallet    `gorm:"foreignKey:UserID" json:"wallet"`
}

type Wallet struct {
	ID               string    `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	UserID           string    `gorm:"type:uuid;uniqueIndex" json:"user_id"`
	AvailableBalance float64   `gorm:"type:decimal(10,2);default:0.0" json:"available_balance"`
	PendingBalance   float64   `gorm:"type:decimal(10,2);default:0.0" json:"pending_balance"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}
