package models

import (
	"time"

	"gorm.io/datatypes"
)

type ProductCategory string

const (
	CategoryElectronics ProductCategory = "Electronics"
	CategoryFashion     ProductCategory = "Clothing & Fashion"
	CategoryShoes       ProductCategory = "Shoes"
	CategoryBeauty      ProductCategory = "Beauty & Personal Care"
	CategoryHome        ProductCategory = "Home & Furniture"
	CategoryAppliances  ProductCategory = "Appliances"
	CategoryPhones      ProductCategory = "Phones & Computers"
	CategoryOther       ProductCategory = "Other"
)

type ProductStatus string

const (
	ProductStatusActive   ProductStatus = "ACTIVE"
	ProductStatusInactive ProductStatus = "INACTIVE"
	ProductStatusSoldOut  ProductStatus = "SOLD_OUT"
)

type Product struct {
	ID             string          `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	SellerID       string          `gorm:"type:uuid;index" json:"seller_id"`
	Seller         User            `gorm:"foreignKey:SellerID" json:"seller,omitempty"`
	Name           string          `gorm:"not null" json:"name"`
	ItemCode       string          `gorm:"uniqueIndex;not null" json:"item_code"`
	Category       ProductCategory `gorm:"type:varchar(50);not null" json:"category"`
	Price          float64         `gorm:"type:decimal(10,2);not null" json:"price"`
	Description    string          `json:"description"`
	Specifications datatypes.JSON  `gorm:"type:jsonb" json:"specifications"`
	ImageURLs      datatypes.JSON  `gorm:"type:jsonb" json:"image_urls"`
	Status         ProductStatus   `gorm:"type:varchar(20);default:'ACTIVE'" json:"status"`
	CreatedAt      time.Time       `json:"created_at"`
	UpdatedAt      time.Time       `json:"updated_at"`
}
