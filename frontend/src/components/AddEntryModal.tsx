import React, { useState } from 'react';
import { X, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useVaultStore } from '../store/vaultStore';

interface AddEntryModalProps {
    onClose: () => void;
}

export default function AddEntryModal({ onClose }: AddEntryModalProps) {
    const [siteName, setSiteName] = useState('');
    const [url, setUrl] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const { addEntry, isLoading } = useVaultStore();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!siteName.trim()) {
            setError('Site name is required');
            return;
        }
        if (!password.trim()) {
            setError('Password is required');
            return;
        }

        try {
            await addEntry({
                siteName: siteName.trim(),
                url: url.trim(),
                password: password.trim(),
            });
            onClose();
        } catch (err) {
            setError('Failed to add entry');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-bg-surface border border-border rounded-2xl p-6 w-full max-w-md shadow-glow-lg">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-text-primary font-mono">
                        Add New Entry
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-text-muted hover:text-text-primary transition-colors p-1 hover:bg-bg-elevated rounded"
                        disabled={isLoading}
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="siteName" className="block text-sm font-medium text-text-secondary mb-2">
                            Site Name <span className="text-danger">*</span>
                        </label>
                        <input
                            id="siteName"
                            type="text"
                            value={siteName}
                            onChange={(e) => setSiteName(e.target.value)}
                            className="w-full px-4 py-3 bg-bg-elevated border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                            placeholder="e.g., GitHub, Gmail"
                            disabled={isLoading}
                        />
                    </div>

                    <div>
                        <label htmlFor="url" className="block text-sm font-medium text-text-secondary mb-2">
                            URL (optional)
                        </label>
                        <input
                            id="url"
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            className="w-full px-4 py-3 bg-bg-elevated border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                            placeholder="https://example.com"
                            disabled={isLoading}
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-text-secondary mb-2">
                            Password <span className="text-danger">*</span>
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-bg-elevated border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all pr-12"
                                placeholder="Enter password"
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

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 bg-bg-elevated hover:bg-border text-text-secondary hover:text-text-primary py-3 px-4 rounded-lg transition-all border border-border"
                            disabled={isLoading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 bg-accent hover:bg-accent-hover text-white py-3 px-4 rounded-lg transition-all shadow-md hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Adding...
                                </>
                            ) : (
                                'Add Entry'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
