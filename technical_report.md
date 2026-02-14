# SecureVault: Comprehensive Technical Project Report

## 1. Introduction
SecureVault is a Zero-Knowledge password management solution developed as a secure-by-design application. In an era where database breaches are common, SecureVault ensures that even if the backend database is compromised, the user's sensitive credentials remain encrypted and unreadable by any unauthorized party.

### 1.1 Problem Statement
Traditional web applications store sensitive data in a way that requires the server to "know" the password or have access to decryption keys. This creates a Single Point of Failure (SPOF). SecureVault solves this by moving all cryptographic operations to the client-side, ensuring only the owner of the Master Password can access the data.

## 2. Security Architecture
SecureVault follows the "Zero-Knowledge" principle, ensuring that the service provider has no access to user data.

### 2.1 Key Derivation (PBKDF2)
When a user logs in, the Master Password is not sent to the server. Instead, it is processed locally using **PBKDF2-HMAC-SHA256**:
- **Iterations:** 600,000 rounds.
- **Salt:** 128-bit cryptographically secure random value.
- **Output:** Two distinct keys are generated:
  - **Key A (Encryption):** Kept in memory, never sent to the network.
  - **Key B (Authentication):** Sent to the server for identity verification.

### 2.2 Vault Encryption (AES-GCM)
The entire vault is stored as a single encrypted JSON blob.
- **Algorithm:** AES-256-GCM.
- **Integrity:** The Galois/Counter Mode (GCM) ensures that if any part of the encrypted data is tampered with, the decryption will fail, protecting against data corruption or malicious injection.

## 3. Technology Stack
| Component | Technology |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite |
| **Backend** | Go (Golang) with Gin Gonic |
| **Database** | SQLite |
| **Cryptography** | Native WebCrypto API (Browser) |
| **Styling** | Tailwind CSS |

## 4. Operational Workflows
1. **User Sign-up:** A random salt is generated; keys A and B are derived. Key B is hashed and stored on the server along with the salt.
2. **User Login:** The browser fetches the salt, derives the keys, and sends Key B. The server returns the encrypted vault blob.
3. **Data Protection:** Every time a password is added, the vault is re-encrypted with a new Initialization Vector (IV) and sent to the server.

## 5. Security Threat Model
| Threat | Mitigation Strategy |
| :--- | :--- |
| **Server Breach** | Since the server only stores encrypted blobs and hashes of auth keys, the attacker gains no plaintext passwords. |
| **Brute Force (Offline)** | 600,000 iterations of PBKDF2 make offline cracking attempts extremely slow and impractical. |
| **Man-in-the-Middle** | All traffic is intended to be served over HTTPS; however, even if traffic is intercepted, the data is already AES-encrypted. |

## 6. Future Scope
- **Multi-Factor Authentication (MFA):** Implementation of TOTP for an extra layer of security.
- **Password Strength Analysis:** Real-time feedback on password complexity.
- **Auto-Logout:** Closing the vault session after a period of inactivity to protect against physical access.

## 7. Conclusion
SecureVault represents a modern approach to credential management, prioritizing user privacy and data integrity through client-side cryptography. It demonstrates that powerful security tools can be built with a focused, Zero-Knowledge design.

---
**Project Status:** MVP Complete
**Report Date:** February 12, 2026
