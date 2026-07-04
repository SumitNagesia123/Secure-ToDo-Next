'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function SecretsCabinet() {
  const { 
    isVaultUnlocked, 
    secrets, 
    decryptedSecrets, 
    addSecret, 
    deleteSecret, 
    showToast 
  } = useApp();

  const [label, setLabel] = useState('');
  const [value, setValue] = useState('');
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>({});
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !value.trim()) {
      showToast('Please fill in all secret fields.', 'warning');
      return;
    }

    const success = await addSecret(label.trim(), value.trim());
    if (success) {
      setLabel('');
      setValue('');
      setIsAdding(false);
    }
  };

  const handleCopy = (secretId: string, plainVal: string) => {
    navigator.clipboard.writeText(plainVal);
    showToast('Secret copied to clipboard.', 'success');
  };

  const toggleReveal = (secretId: string) => {
    setRevealedSecrets((prev) => ({
      ...prev,
      [secretId]: !prev[secretId],
    }));
  };

  if (!isVaultUnlocked) {
    return (
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-2xl p-8 text-center shadow-sm">
        <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-500 mx-auto mb-4 animate-pulse">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">Secrets Cabinet Locked</h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 max-w-md mx-auto">
          The secrets cabinet is encrypted using zero-knowledge client-side encryption. Please decrypt your vault from the navbar to access or add credentials.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header and Toggle Add Form */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Secure Secrets Cabinet
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Store API keys, database credentials, and production tokens. All values are encrypted with your master key.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
            isAdding
              ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white border-transparent shadow'
          }`}
        >
          {isAdding ? (
            'Cancel'
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              New Secret
            </>
          )}
        </button>
      </div>

      {/* Add New Secret Form */}
      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-xl p-5 shadow-sm space-y-4 animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="secret-label" className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-450 uppercase tracking-wider mb-2">
                Secret Label / Identifier
              </label>
              <input
                type="text"
                id="secret-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. AWS Production Access Key"
                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="secret-value" className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-450 uppercase tracking-wider mb-2">
                Secret Value (Key/Token)
              </label>
              <input
                type="password"
                id="secret-value"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Enter secret text..."
                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-500 dark:text-zinc-400 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-650 hover:bg-indigo-600 text-white cursor-pointer"
            >
              Save Encrypted Secret
            </button>
          </div>
        </form>
      )}

      {/* Secrets Grid List */}
      {secrets.length > 0 ? (
        <div className="grid grid-cols-1 gap-3">
          {secrets.map((sec) => {
            const decVal = decryptedSecrets[sec.id] || '';
            const isRevealed = !!revealedSecrets[sec.id];

            return (
              <div 
                key={sec.id}
                className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-xl p-4 flex items-center justify-between gap-4 hover:border-zinc-300 dark:hover:border-zinc-800 transition-all shadow-sm"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 truncate">
                      {sec.label}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 font-medium">
                      Zero-Knowledge
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 select-all overflow-x-auto max-w-full">
                      {isRevealed ? decVal : '••••••••••••••••••••••••'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {/* Copy Button */}
                  <button
                    onClick={() => handleCopy(sec.id, decVal)}
                    disabled={!decVal}
                    className="p-2 rounded-lg bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-850 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 disabled:opacity-40 transition-colors cursor-pointer"
                    title="Copy Secret"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  </button>

                  {/* Show/Hide Toggle */}
                  <button
                    onClick={() => toggleReveal(sec.id)}
                    disabled={!decVal}
                    className="p-2 rounded-lg bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-850 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 disabled:opacity-40 transition-colors cursor-pointer"
                    title={isRevealed ? 'Hide Secret' : 'Show Secret'}
                  >
                    {isRevealed ? (
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>

                  {/* Delete Button */}
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to permanently delete "${sec.label}"?`)) {
                        deleteSecret(sec.id);
                      }
                    }}
                    className="p-2 rounded-lg bg-zinc-50 hover:bg-rose-50 dark:bg-zinc-900 dark:hover:bg-rose-950/20 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                    title="Delete Secret"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 border-dashed rounded-2xl py-14 text-center">
          <div className="w-12 h-12 rounded-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 dark:text-zinc-600 mx-auto mb-4">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Secrets Cabinet Empty</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-550 mt-1 max-w-[280px] mx-auto leading-normal">
            Securely catalog passwords, certificates, keys, and tokens. Click "New Secret" above to begin.
          </p>
        </div>
      )}
    </div>
  );
}
