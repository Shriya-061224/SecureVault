import React, { useState } from 'react';
import { Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useVaultStore } from '../store/vaultStore';

export default function AuthPage() {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [masterPassword, setMasterPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const { signup, login, isLoading, error, clearError } = useVaultStore();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();

        if (!email || !masterPassword) {
            return;
        }

        try {
            if (isSignUp) {
                await signup(email, masterPassword);
            } else {
                await login(email, masterPassword);
            }
        } catch (err) {
            // Error is already set in store
            console.error('Auth error:', err);
        }
    };

    const switchMode = () => {
        setIsSignUp(!isSignUp);
        clearError();
    };

    return (
        <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated gradient background */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent opacity-10 rounded-full blur-3xl animate-pulse"></div>
            </div>

            {/* Auth card */}
            <div className="relative w-full max-w-md">
                <div className="bg-bg-surface border border-border rounded-2xl p-8 shadow-glow">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/10 rounded-full mb-4">
                            <Lock className="w-8 h-8 text-accent" />
                        </div>
                        <h1 className="text-3xl font-bold font-mono text-text-primary mb-2">
                            SecureVault
                        </h1>
                        <p className="text-text-secondary text-sm">
                            Zero-Knowledge Password Manager
                        </p>
                    </div>

                    {/* Tab switcher */}
                    <div className="flex gap-2 mb-6 bg-bg-elevated rounded-lg p-1">
                        <button
                            onClick={() => !isLoading && switchMode()}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${!isSignUp
                                    ? 'bg-accent text-white shadow-md'
                                    : 'text-text-secondary hover:text-text-primary'
                                }`}
                            disabled={isLoading}
                        >
                            Log In
                        </button>
                        <button
                            onClick={() => !isLoading && switchMode()}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${isSignUp
                                    ? 'bg-accent text-white shadow-md'
                                    : 'text-text-secondary hover:text-text-primary'
                                }`}
                            disabled={isLoading}
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-2">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 bg-bg-elevated border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                                placeholder="you@example.com"
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-text-secondary mb-2">
                                Master Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={masterPassword}
                                    onChange={(e) => setMasterPassword(e.target.value)}
                                    className="w-full px-4 py-3 bg-bg-elevated border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all pr-12"
                                    placeholder="Enter your master password"
                                    required
                                    disabled={isLoading}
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
                                    {isSignUp ? 'Creating Account...' : 'Logging In...'}
                                </>
                            ) : (
                                <>{isSignUp ? 'Create Account' : 'Log In'}</>
                            )}
                        </button>
                    </form>

                    {/* Security notice */}
                    {isSignUp && (
                        <div className="mt-6 p-4 bg-bg-elevated border border-border rounded-lg">
                            <p className="text-xs text-text-muted leading-relaxed">
                                <strong className="text-text-secondary">Important:</strong> Your master password is never sent to our servers.
                                If you forget it, your vault data is permanently inaccessible. This is a security feature, not a bug.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
