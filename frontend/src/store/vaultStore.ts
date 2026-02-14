// vaultStore.ts - Zustand state management for vault

import { create } from 'zustand';
import { VaultEntry, deriveKeys, encryptVault, decryptVault, generateSalt } from '../crypto/vault';
import { api, APIError } from '../api/client';

interface VaultState {
    // Auth state
    token: string | null;
    userId: number | null;

    // Crypto state (in-memory only, never persisted)
    encryptionKey: CryptoKey | null;

    // Vault data
    entries: VaultEntry[];
    isLoading: boolean;
    error: string | null;

    // Actions
    login: (email: string, masterPassword: string) => Promise<void>;
    signup: (email: string, masterPassword: string) => Promise<void>;
    logout: () => void;
    addEntry: (entry: Omit<VaultEntry, 'id' | 'createdAt'>) => Promise<void>;
    deleteEntry: (id: string) => Promise<void>;
    reAuthenticate: (masterPassword: string, email: string) => Promise<void>;
    clearError: () => void;
}

export const useVaultStore = create<VaultState>((set, get) => ({
    token: sessionStorage.getItem('token'),
    userId: sessionStorage.getItem('userId') ? parseInt(sessionStorage.getItem('userId')!) : null,
    encryptionKey: null,
    entries: [],
    isLoading: false,
    error: null,

    clearError: () => set({ error: null }),

    signup: async (email: string, masterPassword: string) => {
        set({ isLoading: true, error: null });
        try {
            // Generate salt
            const salt = generateSalt();

            // Derive keys
            const { encryptionKey, authKey } = await deriveKeys(masterPassword, salt);

            // Sign up
            const { token, user_id } = await api.signup(email, authKey, salt);

            // Store token in sessionStorage
            sessionStorage.setItem('token', token);
            sessionStorage.setItem('userId', user_id.toString());
            sessionStorage.setItem('userEmail', email);

            // Update state
            set({
                token,
                userId: user_id,
                encryptionKey,
                entries: [], // New account, empty vault
                isLoading: false,
            });
        } catch (error) {
            const message = error instanceof APIError ? error.message : 'Sign up failed';
            set({ error: message, isLoading: false });
            throw error;
        }
    },

    login: async (email: string, masterPassword: string) => {
        set({ isLoading: true, error: null });
        try {
            // Get salt
            const { salt } = await api.presalt(email);

            // Derive keys
            const { encryptionKey, authKey } = await deriveKeys(masterPassword, salt);

            // Login
            const { token, user_id, encrypted_blob, iv } = await api.login(email, authKey);

            // Store token in sessionStorage
            sessionStorage.setItem('token', token);
            sessionStorage.setItem('userId', user_id.toString());
            sessionStorage.setItem('userEmail', email);

            // Decrypt vault if it exists
            let entries: VaultEntry[] = [];
            if (encrypted_blob && iv) {
                try {
                    entries = await decryptVault(encrypted_blob, iv, encryptionKey);
                } catch (decryptError) {
                    set({ error: 'Failed to decrypt vault. Wrong master password?', isLoading: false });
                    throw new Error('Decryption failed');
                }
            }

            // Update state
            set({
                token,
                userId: user_id,
                encryptionKey,
                entries,
                isLoading: false,
            });
        } catch (error) {
            const message = error instanceof APIError ? error.message : 'Login failed';
            set({ error: message, isLoading: false });
            throw error;
        }
    },

    reAuthenticate: async (masterPassword: string, email: string) => {
        set({ isLoading: true, error: null });
        try {
            const token = get().token;
            if (!token) throw new Error('No token found');

            // Get salt
            const { salt } = await api.presalt(email);

            // Derive encryption key
            const { encryptionKey } = await deriveKeys(masterPassword, salt);

            // Fetch and decrypt vault
            const { encrypted_blob, iv } = await api.getVault(token);

            let entries: VaultEntry[] = [];
            if (encrypted_blob && iv) {
                try {
                    entries = await decryptVault(encrypted_blob, iv, encryptionKey);
                } catch (decryptError) {
                    set({ error: 'Failed to decrypt vault. Wrong master password?', isLoading: false });
                    throw new Error('Decryption failed');
                }
            }

            set({
                encryptionKey,
                entries,
                isLoading: false,
            });
        } catch (error) {
            const message = error instanceof APIError ? error.message : 'Re-authentication failed';
            set({ error: message, isLoading: false });
            throw error;
        }
    },

    logout: () => {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('userId');
        sessionStorage.removeItem('userEmail');
        set({
            token: null,
            userId: null,
            encryptionKey: null,
            entries: [],
            error: null,
        });
    },

    addEntry: async (entry: Omit<VaultEntry, 'id' | 'createdAt'>) => {
        const { encryptionKey, token, entries } = get();
        if (!encryptionKey || !token) {
            set({ error: 'Not authenticated' });
            return;
        }

        set({ isLoading: true, error: null });
        try {
            // Create new entry with ID and timestamp
            const newEntry: VaultEntry = {
                ...entry,
                id: crypto.randomUUID(),
                createdAt: new Date().toISOString(),
            };

            // Add to entries array
            const updatedEntries = [...entries, newEntry];

            // Encrypt and save
            const { encrypted_blob, iv } = await encryptVault(updatedEntries, encryptionKey);
            await api.saveVault(token, encrypted_blob, iv);

            // Update state
            set({ entries: updatedEntries, isLoading: false });
        } catch (error) {
            const message = error instanceof APIError ? error.message : 'Failed to add entry';
            set({ error: message, isLoading: false });
            throw error;
        }
    },

    deleteEntry: async (id: string) => {
        const { encryptionKey, token, entries } = get();
        if (!encryptionKey || !token) {
            set({ error: 'Not authenticated' });
            return;
        }

        set({ isLoading: true, error: null });
        try {
            // Remove entry
            const updatedEntries = entries.filter((e) => e.id !== id);

            // Encrypt and save
            const { encrypted_blob, iv } = await encryptVault(updatedEntries, encryptionKey);
            await api.saveVault(token, encrypted_blob, iv);

            // Update state
            set({ entries: updatedEntries, isLoading: false });
        } catch (error) {
            const message = error instanceof APIError ? error.message : 'Failed to delete entry';
            set({ error: message, isLoading: false });
            throw error;
        }
    },
}));
