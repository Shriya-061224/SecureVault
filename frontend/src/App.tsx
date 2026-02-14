import React, { useEffect, useState } from 'react';
import AuthPage from './pages/AuthPage';
import VaultPage from './pages/VaultPage';
import { useVaultStore } from './store/vaultStore';
import { Lock, Loader2, Eye, EyeOff } from 'lucide-react';

export default function App() {
    const { token, encryptionKey, reAuthenticate, clearError, error } = useVaultStore();
    const [needsReauth, setNeedsReauth] = useState(false);
    const [masterPassword, setMasterPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Check if we need re-authentication (token exists but no encryption key)
    useEffect(() => {
        if (token && !encryptionKey) {
            setNeedsReauth(true);
        } else {
            setNeedsReauth(false);
        }
    }, [token, encryptionKey]);

    const handleReauth = async (e: React.FormEvent) => {
        e.preventDefault();
        const email = sessionStorage.getItem('userEmail');
        if (!email) {
            // No email found, force logout
            useVaultStore.getState().logout();
            return;
        }

        setIsLoading(true);
        clearError();
        try {
            await reAuthenticate(masterPassword, email);
            setMasterPassword('');
        } catch (err) {
            console.error('Re-auth failed:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // Show re-authentication prompt
    if (needsReauth) {
        return (
            <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <div className="bg-bg-surface border border-border rounded-2xl p-8 shadow-glow">
                        <div className="text-center mb-6">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/10 rounded-full mb-4">
                                <Lock className="w-8 h-8 text-accent" />
                            </div>
                            <h2 className="text-2xl font-bold font-mono text-text-primary mb-2">
                                Re-enter Master Password
                            </h2>
                            <p className="text-text-secondary text-sm">
                                Your session is still active, but you need to re-enter your master password to decrypt your vault.
                            </p>
                        </div>

                        <form onSubmit={handleReauth} className="space-y-4">
                            <div>
                                <label htmlFor="reauth-password" className="block text-sm font-medium text-text-secondary mb-2">
                                    Master Password
                                </label>
                                <div className="relative">
                                    <input
                                        id="reauth-password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={masterPassword}
                                        onChange={(e) => setMasterPassword(e.target.value)}
                                        className="w-full px-4 py-3 bg-bg-elevated border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all pr-12"
                                        placeholder="Enter your master password"
                                        required
                                        disabled={isLoading}
                                        autoFocus
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                                        disabled={isLoading}
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div className="bg-danger/10 border border-danger/30 rounded-lg p-3 text-danger text-sm">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-accent hover:bg-accent-hover text-white font-medium py-3 px-4 rounded-lg transition-all shadow-md hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Unlocking...
                                    </>
                                ) : (
                                    'Unlock Vault'
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => useVaultStore.getState().logout()}
                                className="w-full text-text-secondary hover:text-text-primary text-sm transition-colors"
                                disabled={isLoading}
                            >
                                Log out instead
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    // Show auth page if not logged in
    if (!token || !encryptionKey) {
        return <AuthPage />;
    }

    // Show vault page if authenticated
    return <VaultPage />;
}
