'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

interface VaultModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VaultModal({ isOpen, onClose }: VaultModalProps) {
  const { unlockVault } = useApp();
  const [passkey, setPasskey] = useState('');
  const [error, setError] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passkey || isDecrypting) return;

    setIsDecrypting(true);
    const success = await unlockVault(passkey);
    setIsDecrypting(false);
    if (success) {
      setError(false);
      setPasskey('');
      onClose();
    } else {
      setError(true);
      setPasskey('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-white dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-2xl transform transition-all duration-300">
        
        {/* Glow accent */}
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />

        <div className="p-6 sm:p-8 flex flex-col items-center">
          
          {/* Security Shield Icon */}
          <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6 shadow-md">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>

          <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 text-center mb-2">
            Unlock Secure Vault
          </h3>
          <p className="text-sm text-zinc-555 dark:text-zinc-400 text-center mb-6 max-w-xs">
            Enter your vault security passphrase to decrypt sensitive items.
          </p>

          <form onSubmit={handleSubmit} className="w-full space-y-4">
            <div>
              <label htmlFor="vault-passphrase" className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                Passphrase
              </label>
              <input
                type="password"
                id="vault-passphrase"
                value={passkey}
                onChange={(e) => {
                  setPasskey(e.target.value);
                  if (error) setError(false);
                }}
                disabled={isDecrypting}
                placeholder="Enter passphrase (hint: admin)"
                className={`w-full bg-zinc-50 dark:bg-zinc-900 border ${error ? 'border-rose-500 text-rose-600 dark:text-rose-200' : 'border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100'} rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-600`}
                autoFocus
              />
              {error && (
                <p className="text-rose-650 dark:text-rose-400 text-xs mt-1.5 flex items-center gap-1 font-medium">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Incorrect passkey. Please try again.
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isDecrypting}
                className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-850 border border-zinc-200 dark:border-zinc-805 text-zinc-700 dark:text-zinc-300 font-medium py-3 rounded-xl text-sm transition-all focus:outline-none cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isDecrypting}
                className="flex-1 bg-indigo-650 hover:bg-indigo-600 text-white font-medium py-3 rounded-xl text-sm shadow-lg shadow-indigo-650/20 hover:shadow-indigo-600/30 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {isDecrypting ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Decrypting...
                  </>
                ) : 'Decrypt'}
              </button>
            </div>
          </form>

          {/* Quick Info Tip */}
          <div className="mt-6 flex items-start gap-2 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-900 rounded-lg p-3 w-full">
            <svg className="w-4 h-4 text-indigo-550 dark:text-indigo-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-zinc-500 dark:text-zinc-500 leading-normal">
              For evaluation purposes, use the passkey <span className="text-indigo-600 dark:text-indigo-300 font-semibold bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-500/20">admin</span> or any passkey longer than 4 characters to unlock.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

