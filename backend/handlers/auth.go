package handlers

import (
	"crypto/hmac"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
	"securevault/database"
	"securevault/models"
)

// generateJWT creates a JWT token for a user
func generateJWT(userID int) (string, error) {
	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		secret = "dev-secret-change-in-prod"
	}

	claims := jwt.MapClaims{
		"user_id": userID,
		"exp":     time.Now().Add(24 * time.Hour).Unix(),
		"iat":     time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(secret))
}

// generateFakeSalt creates a deterministic fake salt to prevent user enumeration
func generateFakeSalt(email string) string {
	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		secret = "dev-secret-change-in-prod"
	}

	h := hmac.New(sha256.New, []byte(secret))
	h.Write([]byte(email))
	hash := h.Sum(nil)
	
	// Return first 16 bytes as base64
	return base64.StdEncoding.EncodeToString(hash[:16])
}

// Presalt returns the user's salt or a fake salt if user doesn't exist
func Presalt(c *gin.Context) {
	var req models.PresaltRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: "invalid request"})
		return
	}

	var salt string
	err := database.DB.QueryRow("SELECT salt FROM users WHERE email = ?", req.Email).Scan(&salt)
	
	if err == sql.ErrNoRows {
		// User doesn't exist - return deterministic fake salt
		salt = generateFakeSalt(req.Email)
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: "server error"})
		return
	}

	c.JSON(http.StatusOK, models.PresaltResponse{Salt: salt})
}

// Signup creates a new user account
func Signup(c *gin.Context) {
	var req models.SignupRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: "invalid request"})
		return
	}

	// Check if email already exists
	var exists int
	err := database.DB.QueryRow("SELECT COUNT(*) FROM users WHERE email = ?", req.Email).Scan(&exists)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: "server error"})
		return
	}
	if exists > 0 {
		c.JSON(http.StatusConflict, models.ErrorResponse{Error: "email already registered"})
		return
	}

	// Hash the auth key with bcrypt
	hash, err := bcrypt.GenerateFromPassword([]byte(req.AuthKey), 12)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: "server error"})
		return
	}

	// Insert new user
	result, err := database.DB.Exec(
		"INSERT INTO users (email, auth_key_hash, salt) VALUES (?, ?, ?)",
		req.Email, string(hash), req.Salt,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: "server error"})
		return
	}

	userID, err := result.LastInsertId()
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: "server error"})
		return
	}

	// Generate JWT
	token, err := generateJWT(int(userID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: "server error"})
		return
	}

	c.JSON(http.StatusCreated, models.AuthResponse{
		Token:  token,
		UserID: int(userID),
	})
}

// Login authenticates an existing user
func Login(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: "invalid request"})
		return
	}

	// Fetch user by email
	var user models.User
	var encryptedBlob, iv sql.NullString
	err := database.DB.QueryRow(
		"SELECT id, auth_key_hash, encrypted_blob, iv FROM users WHERE email = ?",
		req.Email,
	).Scan(&user.ID, &user.AuthKeyHash, &encryptedBlob, &iv)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusUnauthorized, models.ErrorResponse{Error: "invalid credentials"})
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: "server error"})
		return
	}

	// Compare auth key with bcrypt hash
	err = bcrypt.CompareHashAndPassword([]byte(user.AuthKeyHash), []byte(req.AuthKey))
	if err != nil {
		c.JSON(http.StatusUnauthorized, models.ErrorResponse{Error: "invalid credentials"})
		return
	}

	// Generate JWT
	token, err := generateJWT(user.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: "server error"})
		return
	}

	// Prepare response
	response := models.AuthResponse{
		Token:  token,
		UserID: user.ID,
	}

	if encryptedBlob.Valid {
		response.EncryptedBlob = &encryptedBlob.String
	}
	if iv.Valid {
		response.IV = &iv.String
	}

	c.JSON(http.StatusOK, response)
}
