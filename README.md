# SecureVault

**Zero-Knowledge Password Manager**

A web-based password manager with strict Zero-Knowledge architecture. Your master password never leaves your browser, and the server stores only encrypted data it cannot decrypt.

## 🔒 Security Architecture

SecureVault follows a Zero-Knowledge (ZK) model:

- **Master Password Never Sent**: Your master password is used locally to derive two cryptographic keys using PBKDF2 (600,000 iterations)
  - **Key A (Encryption Key)**: Non-extractable CryptoKey for AES-GCM encryption - NEVER leaves your browser
  - **Key B (Auth Key)**: Sent to server for authentication (server stores bcrypt hash)
- **Client-Side Encryption**: All encryption/decryption happens in your browser using the native WebCrypto API
- **Server Stores Ciphertext**: The server only stores encrypted blobs it is mathematically incapable of decrypting

## ⚠️ Why There Is No "Forgot Password" Feature

SecureVault uses a Zero-Knowledge architecture. Your Master Password is never sent to the server. Instead, it is used locally to derive two cryptographic keys: one for authentication (sent to server) and one for encryption (never leaves your browser). 

**Because the server never holds your encryption key, it is mathematically impossible for us to reset or recover your vault.**

If you forget your Master Password, your vault data is permanently inaccessible. **This is a feature, not a bug.** It's the price of true zero-knowledge security.

## 🛠️ Tech Stack

**Backend:**
- Go 1.21+
- Gin web framework
- SQLite database
- JWT authentication
- bcrypt password hashing

**Frontend:**
- React 18
- TypeScript 5
- Vite 5
- Tailwind CSS 3
- Zustand (state management)
- Lucide React (icons)
- Native WebCrypto API (no external crypto libraries)

## 📋 Prerequisites

- **Go 1.21+** - [Download here](https://go.dev/dl/)
- **Node.js 18+** - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

## 🚀 Getting Started

### 1. Clone or Navigate to Project

```bash
cd C:\Users\user\.gemini\antigravity\scratch\securevault
```

### 2. Backend Setup

```bash
cd backend

# Install Go dependencies
go mod tidy

# Run the server (creates securevault.db automatically)
go run main.go
```

The backend server will start on `http://localhost:8080`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on `http://localhost:5173`

### 4. Open in Browser

Navigate to `http://localhost:5173` and create your account!

## 📁 Project Structure

```
securevault/
├── backend/
│   ├── main.go              # Server entry point
│   ├── database/
│   │   └── db.go            # SQLite initialization
│   ├── models/
│   │   └── models.go        # Data structures
│   ├── middleware/
│   │   └── jwt.go           # JWT authentication
│   └── handlers/
│       ├── auth.go          # Auth endpoints
│       └── vault.go         # Vault endpoints
└── frontend/
    └── src/
        ├── crypto/
        │   └── vault.ts     # ALL crypto operations (WebCrypto)
        ├── api/
        │   └── client.ts    # API client
        ├── store/
        │   └── vaultStore.ts # Zustand state management
        ├── pages/
        │   ├── AuthPage.tsx
        │   └── VaultPage.tsx
        └── components/
            ├── EntryCard.tsx
            └── AddEntryModal.tsx
```

## 🔐 How It Works

### Sign Up Flow
1. User enters email + master password
2. Browser generates random 16-byte salt
3. PBKDF2 derives encryption key (Key A) and auth key (Key B)
4. Auth key sent to server (server stores bcrypt hash)
5. Salt stored on server (plaintext - not secret)
6. JWT token returned, user logged in

### Login Flow
1. User enters email + master password
2. Browser fetches salt from server
3. PBKDF2 derives both keys using salt
4. Auth key sent to server for verification
5. Server returns JWT + encrypted vault blob
6. Browser decrypts vault using encryption key

### Add Password Flow
1. User adds new entry in UI
2. Browser encrypts entire vault with AES-GCM
3. Encrypted blob sent to server
4. Server stores ciphertext (cannot decrypt)

## 🎨 UI Design

The UI follows a "secure vault / dark terminal" aesthetic:
- Near-black backgrounds (#0a0a0f)
- Indigo accent colors (#6366f1)
- Space Mono monospace font for headings
- Inter sans-serif for body text
- Subtle glow effects and smooth animations

## 🔧 Environment Variables

**Backend** (`.env`):
```
JWT_SECRET=dev-secret-change-in-prod
PORT=8080
```

**Frontend** (`.env`):
```
VITE_API_URL=http://localhost:8080/api/v1
```

## 🚫 Out of Scope (MVP)

The following features are intentionally NOT included in this MVP:
- Password generator
- Browser extension
- 2FA / TOTP
- Per-item encryption
- Search/filter
- Edit entry (use delete + re-add)
- Password strength indicators
- Import/export
- Email verification
- Password reset (impossible by design)

## 🎓 For Your College Project

This project demonstrates:
- ✅ Modern web development (React + Go)
- ✅ Cryptography principles (PBKDF2, AES-GCM)
- ✅ Zero-Knowledge architecture
- ✅ RESTful API design
- ✅ JWT authentication
- ✅ State management (Zustand)
- ✅ TypeScript type safety
- ✅ Responsive UI design

## 📝 License

This is a college project. Feel free to use and modify as needed for educational purposes.

## 🙏 Credits

Built following a comprehensive technical PRD with security-first principles.
