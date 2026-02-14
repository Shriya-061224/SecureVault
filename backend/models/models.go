package models

import "time"

// User represents a user in the database
type User struct {
	ID            int       `json:"id"`
	Email         string    `json:"email"`
	AuthKeyHash   string    `json:"-"` // Never send in JSON responses
	Salt          string    `json:"salt"`
	EncryptedBlob *string   `json:"encrypted_blob,omitempty"`
	IV            *string   `json:"iv,omitempty"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

// PresaltRequest is the request body for /auth/presalt
type PresaltRequest struct {
	Email string `json:"email" binding:"required,email"`
}

// PresaltResponse is the response for /auth/presalt
type PresaltResponse struct {
	Salt string `json:"salt"`
}

// SignupRequest is the request body for /auth/signup
type SignupRequest struct {
	Email   string `json:"email" binding:"required,email"`
	AuthKey string `json:"auth_key" binding:"required"`
	Salt    string `json:"salt" binding:"required"`
}

// LoginRequest is the request body for /auth/login
type LoginRequest struct {
	Email   string `json:"email" binding:"required,email"`
	AuthKey string `json:"auth_key" binding:"required"`
}

// AuthResponse is the response for signup and login
type AuthResponse struct {
	Token         string  `json:"token"`
	UserID        int     `json:"user_id"`
	EncryptedBlob *string `json:"encrypted_blob,omitempty"`
	IV            *string `json:"iv,omitempty"`
}

// VaultResponse is the response for GET /vault
type VaultResponse struct {
	EncryptedBlob *string `json:"encrypted_blob"`
	IV            *string `json:"iv"`
}

// SaveVaultRequest is the request body for PUT /vault
type SaveVaultRequest struct {
	EncryptedBlob string `json:"encrypted_blob" binding:"required"`
	IV            string `json:"iv" binding:"required"`
}

// MessageResponse is a generic message response
type MessageResponse struct {
	Message string `json:"message"`
}

// ErrorResponse is a generic error response
type ErrorResponse struct {
	Error string `json:"error"`
}
