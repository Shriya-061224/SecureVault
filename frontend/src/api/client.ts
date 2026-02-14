// client.ts - ALL API calls centralized here

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

interface PresaltResponse {
    salt: string;
}

interface AuthResponse {
    token: string;
    user_id: number;
    encrypted_blob?: string | null;
    iv?: string | null;
}

interface VaultResponse {
    encrypted_blob: string | null;
    iv: string | null;
}

interface ErrorResponse {
    error: string;
}

class APIError extends Error {
    constructor(public statusCode: number, message: string) {
        super(message);
        this.name = 'APIError';
    }
}

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const error: ErrorResponse = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new APIError(response.status, error.error || 'Request failed');
    }
    return response.json();
}

export const api = {
    // Get salt for a user (or fake salt if user doesn't exist)
    presalt: async (email: string): Promise<{ salt: string }> => {
        const response = await fetch(`${API_BASE_URL}/auth/presalt`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
        });
        return handleResponse<PresaltResponse>(response);
    },

    // Sign up a new user
    signup: async (
        email: string,
        authKey: string,
        salt: string
    ): Promise<{ token: string; user_id: number }> => {
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, auth_key: authKey, salt }),
        });
        return handleResponse<AuthResponse>(response);
    },

    // Log in an existing user
    login: async (
        email: string,
        authKey: string
    ): Promise<{
        token: string;
        user_id: number;
        encrypted_blob: string | null;
        iv: string | null;
    }> => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, auth_key: authKey }),
        });
        const data = await handleResponse<AuthResponse>(response);
        return {
            token: data.token,
            user_id: data.user_id,
            encrypted_blob: data.encrypted_blob || null,
            iv: data.iv || null,
        };
    },

    // Get encrypted vault for authenticated user
    getVault: async (token: string): Promise<{ encrypted_blob: string | null; iv: string | null }> => {
        const response = await fetch(`${API_BASE_URL}/vault`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
        });
        return handleResponse<VaultResponse>(response);
    },

    // Save encrypted vault
    saveVault: async (token: string, encrypted_blob: string, iv: string): Promise<void> => {
        const response = await fetch(`${API_BASE_URL}/vault`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ encrypted_blob, iv }),
        });
        await handleResponse<{ message: string }>(response);
    },
};

export { APIError };
