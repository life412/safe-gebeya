package handlers

import (
	"math/rand"
	"net/http"
	"time"
	"fmt"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/datatypes"
	"safe-gebeya/internal/database"
	"safe-gebeya/internal/models"
)

type CreateProductInput struct {
	Name           string                 `json:"name" binding:"required"`
	Category       models.ProductCategory `json:"category" binding:"required"`
	Price          float64                `json:"price" binding:"required,gt=0"`
	Description    string                 `json:"description"`
	Specifications datatypes.JSON         `json:"specifications"`
	ImageURLs      datatypes.JSON         `json:"image_urls"`
}

func generateItemCode() string {
	// Generates a random 6-character alphanumeric string
	const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	var seededRand *rand.Rand = rand.New(rand.NewSource(time.Now().UnixNano()))
	b := make([]byte, 6)
	for i := range b {
		b[i] = charset[seededRand.Intn(len(charset))]
	}
	return string(b)
}

func CreateProduct(c *gin.Context) {
	sellerID := c.MustGet("userID").(string)

	var input CreateProductInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	product := models.Product{
		SellerID:       sellerID,
		Name:           input.Name,
		Category:       input.Category,
		Price:          input.Price,
		Description:    input.Description,
		Specifications: input.Specifications,
		ImageURLs:      input.ImageURLs,
		Status:         models.ProductStatusActive,
	}

	// Generate a unique ItemCode
	var itemCode string
	for {
		itemCode = generateItemCode()
		var count int64
		database.DB.Model(&models.Product{}).Where("item_code = ?", itemCode).Count(&count)
		if count == 0 {
			break
		}
	}
	product.ItemCode = itemCode

	if err := database.DB.Create(&product).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create product"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":   "Product created successfully",
		"product":   product,
		"link_path": fmt.Sprintf("/item/%s", product.ItemCode),
	})
}

func GetProduct(c *gin.Context) {
	// Can be UUID ID or 6-char ItemCode
	idOrCode := c.Param("id")

	var product models.Product
	query := database.DB.Preload("Seller")
	if _, err := uuid.Parse(idOrCode); err == nil {
		query = query.Where("id = ? OR item_code = ?", idOrCode, idOrCode)
	} else {
		query = query.Where("item_code = ?", idOrCode)
	}

	if err := query.First(&product).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Product not found"})
		return
	}

	c.JSON(http.StatusOK, product)
}

func ListSellerProducts(c *gin.Context) {
	sellerID := c.MustGet("userID").(string)

	var products []models.Product
	if err := database.DB.Where("seller_id = ?", sellerID).Order("created_at desc").Find(&products).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch products"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"products": products})
}

type UpdateProductStatusInput struct {
	Status models.ProductStatus `json:"status" binding:"required"`
}

func UpdateProductStatus(c *gin.Context) {
	sellerID := c.MustGet("userID").(string)
	productID := c.Param("id")

	var input UpdateProductStatusInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var product models.Product
	if err := database.DB.Where("id = ? AND seller_id = ?", productID, sellerID).First(&product).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Product not found or unauthorized"})
		return
	}

	product.Status = input.Status
	if err := database.DB.Save(&product).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update product status"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Product status updated", "product": product})
}

func GetSellerStore(c *gin.Context) {
	sellerID := c.Param("sellerId")

	var seller models.User
	if err := database.DB.Where("id = ?", sellerID).First(&seller).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Seller not found"})
		return
	}

	if seller.Role != models.RoleSeller {
		c.JSON(http.StatusBadRequest, gin.H{"error": "User is not a seller"})
		return
	}

	var products []models.Product
	if err := database.DB.Where("seller_id = ? AND status = ?", sellerID, models.ProductStatusActive).Order("created_at desc").Find(&products).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch seller products"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"seller": gin.H{
			"id":                seller.ID,
			"phone":             seller.Phone,
			"is_phone_verified": seller.IsPhoneVerified,
		},
		"products": products,
	})
}
