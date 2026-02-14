import React, { useState } from 'react';
import { Lock, Plus, LogOut } from 'lucide-react';
import { useVaultStore } from '../store/vaultStore';
import EntryCard from '../components/EntryCard';
import AddEntryModal from '../components/AddEntryModal';

export default function VaultPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { entries, logout } = useVaultStore();

    return (
        <div className="min-h-screen bg-bg-primary">
            {/* Header */}
            <header className="bg-bg-surface border-b border-border">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                            <Lock className="w-5 h-5 text-accent" />
                        </div>
                        <h1 className="text-xl font-bold font-mono text-text-primary">
                            SecureVault
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg transition-all shadow-md hover:shadow-glow"
                        >
                            <Plus className="w-4 h-4" />
                            Add Entry
                        </button>
                        <button
                            onClick={logout}
                            className="flex items-center gap-2 bg-bg-elevated hover:bg-border text-text-secondary hover:text-text-primary px-4 py-2 rounded-lg transition-all border border-border"
                        >
                            <LogOut className="w-4 h-4" />
                            Log Out
                        </button>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="max-w-4xl mx-auto px-4 py-8">
                {entries.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-bg-surface border border-border rounded-full mb-4">
                            <Lock className="w-10 h-10 text-text-muted" />
                        </div>
                        <h2 className="text-xl font-semibold text-text-primary mb-2">
                            Your vault is empty
                        </h2>
                        <p className="text-text-secondary mb-6">
                            Add your first password to get started
                        </p>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-6 py-3 rounded-lg transition-all shadow-md hover:shadow-glow"
                        >
                            <Plus className="w-5 h-5" />
                            Add Your First Entry
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {entries.map((entry) => (
                            <EntryCard key={entry.id} entry={entry} />
                        ))}
                    </div>
                )}
            </main>

            {/* Add Entry Modal */}
            {isModalOpen && <AddEntryModal onClose={() => setIsModalOpen(false)} />}
        </div>
    );
}
