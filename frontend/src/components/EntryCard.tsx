import React, { useState } from 'react';
import { Eye, EyeOff, Copy, Trash2, ExternalLink, Check } from 'lucide-react';
import { VaultEntry } from '../crypto/vault';
import { useVaultStore } from '../store/vaultStore';

interface EntryCardProps {
    entry: VaultEntry;
}

export default function EntryCard({ entry }: EntryCardProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [copied, setCopied] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const { deleteEntry } = useVaultStore();

    const handleCopy = async () => {
        await navigator.clipboard.writeText(entry.password);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDelete = async () => {
        await deleteEntry(entry.id);
    };

    return (
        <div className="bg-bg-surface border border-border rounded-xl p-5 hover:border-accent/30 hover:shadow-glow transition-all">
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-text-primary mb-1">
                        {entry.siteName}
                    </h3>
                    {entry.url && (
                        <a
                            href={entry.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-text-secondary hover:text-accent transition-colors inline-flex items-center gap-1"
                        >
                            {entry.url}
                            <ExternalLink className="w-3 h-3" />
                        </a>
                    )}
                </div>

                {/* Delete button */}
                {!showDeleteConfirm ? (
                    <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="text-text-muted hover:text-danger transition-colors p-2 hover:bg-danger/10 rounded-lg"
                        title="Delete entry"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                ) : (
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-text-secondary">Delete?</span>
                        <button
                            onClick={handleDelete}
                            className="text-xs bg-danger hover:bg-danger/80 text-white px-3 py-1 rounded transition-colors"
                        >
                            Yes
                        </button>
                        <button
                            onClick={() => setShowDeleteConfirm(false)}
                            className="text-xs bg-bg-elevated hover:bg-border text-text-secondary px-3 py-1 rounded transition-colors"
                        >
                            No
                        </button>
                    </div>
                )}
            </div>

            {/* Password field */}
            <div className="bg-bg-elevated border border-border rounded-lg p-3 flex items-center justify-between">
                <div className="flex-1 font-mono text-sm">
                    {showPassword ? (
                        <span className="text-text-primary">{entry.password}</span>
                    ) : (
                        <span className="text-text-muted">••••••••••••</span>
                    )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                    {/* Toggle visibility */}
                    <button
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-text-muted hover:text-text-primary transition-colors p-1.5 hover:bg-bg-surface rounded"
                        title={showPassword ? 'Hide password' : 'Show password'}
                    >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>

                    {/* Copy to clipboard */}
                    <button
                        onClick={handleCopy}
                        className="text-text-muted hover:text-accent transition-colors p-1.5 hover:bg-accent/10 rounded"
                        title="Copy password"
                    >
                        {copied ? (
                            <Check className="w-4 h-4 text-success" />
                        ) : (
                            <Copy className="w-4 h-4" />
                        )}
                    </button>
                </div>
            </div>

            {/* Timestamp */}
            <div className="mt-3 text-xs text-text-muted">
                Added {new Date(entry.createdAt).toLocaleDateString()}
            </div>
        </div>
    );
}
