package handlers

import (
	"database/sql"
	"net/http"

	"github.com/gin-gonic/gin"
	"securevault/database"
	"securevault/models"
)

// GetVault fetches the encrypted vault for the authenticated user
func GetVault(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, models.ErrorResponse{Error: "unauthorized"})
		return
	}

	var encryptedBlob, iv sql.NullString
	err := database.DB.QueryRow(
		"SELECT encrypted_blob, iv FROM users WHERE id = ?",
		userID,
	).Scan(&encryptedBlob, &iv)

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: "server error"})
		return
	}

	response := models.VaultResponse{}
	if encryptedBlob.Valid {
		response.EncryptedBlob = &encryptedBlob.String
	}
	if iv.Valid {
		response.IV = &iv.String
	}

	c.JSON(http.StatusOK, response)
}

// SaveVault saves the encrypted vault for the authenticated user
func SaveVault(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, models.ErrorResponse{Error: "unauthorized"})
		return
	}

	var req models.SaveVaultRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: "invalid request"})
		return
	}

	_, err := database.DB.Exec(
		"UPDATE users SET encrypted_blob = ?, iv = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
		req.EncryptedBlob, req.IV, userID,
	)

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: "server error"})
		return
	}

	c.JSON(http.StatusOK, models.MessageResponse{Message: "Vault saved"})
}
