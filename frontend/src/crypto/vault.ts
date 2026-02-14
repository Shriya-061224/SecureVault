// vault.ts - ALL cryptographic operations using WebCrypto API
// This is the single source of truth for encryption/decryption

export interface VaultEntry {
    id: string;          // uuid (generated client-side)
    siteName: string;
    url: string;
    password: string;
    createdAt: string;   // ISO timestamp
}

// Convert ArrayBuffer to base64 string
export function bufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

// Convert base64 string to ArrayBuffer
export function base64ToBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
}

// Convert string to Uint8Array
function encode(str: string): Uint8Array {
    return new TextEncoder().encode(str);
}

// Convert Uint8Array to string
function decode(buffer: ArrayBuffer): string {
    return new TextDecoder().decode(buffer);
}

// Concatenate two Uint8Arrays
function concat(a: Uint8Array, b: Uint8Array): Uint8Array {
    const result = new Uint8Array(a.length + b.length);
    result.set(a, 0);
    result.set(b, a.length);
    return result;
}

// Generate a fresh random salt (call only on sign-up)
export function generateSalt(): string {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    return bufferToBase64(salt.buffer);
}

// Derive both keys from master password + salt
// Returns: { encryptionKey: CryptoKey (non-extractable), authKey: string }
export async function deriveKeys(
    masterPassword: string,
    saltBase64: string
): Promise<{ encryptionKey: CryptoKey; authKey: string }> {
    const salt = base64ToBuffer(saltBase64);

    // Step 1: Import base key from master password
    const baseKey = await crypto.subtle.importKey(
        'raw',
        encode(masterPassword),
        'PBKDF2',
        false,
        ['deriveKey', 'deriveBits']
    );

    // Step 2: Derive Encryption Key (Key A) - NON-EXTRACTABLE
    const encryptionKey = await crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt: salt,
            iterations: 600_000,
            hash: 'SHA-256',
        },
        baseKey,
        {
            name: 'AES-GCM',
            length: 256,
        },
        false, // NOT extractable - it can never be read out of memory
        ['encrypt', 'decrypt']
    );

    // Step 3: Derive Auth Bits (Key B) - different salt context
    const authSalt = concat(new Uint8Array(salt), encode('auth'));
    const authBits = await crypto.subtle.deriveBits(
        {
            name: 'PBKDF2',
            salt: authSalt,
            iterations: 600_000,
            hash: 'SHA-256',
        },
        baseKey,
        256
    );

    // Convert auth bits to base64 string (this goes to server)
    const authKey = bufferToBase64(authBits);

    return { encryptionKey, authKey };
}

// Encrypt the full entries array → { encrypted_blob, iv } (both base64)
export async function encryptVault(
    entries: VaultEntry[],
    encryptionKey: CryptoKey
): Promise<{ encrypted_blob: string; iv: string }> {
    const plaintext = JSON.stringify(entries);

    // Generate a fresh IV for this encryption operation
    const iv = crypto.getRandomValues(new Uint8Array(12)); // 12 bytes for AES-GCM

    // Encrypt using AES-GCM
    const ciphertext = await crypto.subtle.encrypt(
        {
            name: 'AES-GCM',
            iv: iv,
        },
        encryptionKey,
        encode(plaintext)
    );

    return {
        encrypted_blob: bufferToBase64(ciphertext),
        iv: bufferToBase64(iv.buffer),
    };
}

// Decrypt blob → VaultEntry array
export async function decryptVault(
    encrypted_blob: string,
    iv: string,
    encryptionKey: CryptoKey
): Promise<VaultEntry[]> {
    const ciphertext = base64ToBuffer(encrypted_blob);
    const ivBuffer = base64ToBuffer(iv);

    // Decrypt using AES-GCM
    const plaintext = await crypto.subtle.decrypt(
        {
            name: 'AES-GCM',
            iv: ivBuffer,
        },
        encryptionKey,
        ciphertext
    );

    const decryptedString = decode(plaintext);
    return JSON.parse(decryptedString);
}
