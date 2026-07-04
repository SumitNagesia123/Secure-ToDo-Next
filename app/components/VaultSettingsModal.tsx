'use client';

import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface VaultSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VaultSettingsModal({ isOpen, onClose }: VaultSettingsModalProps) {
  const { 
    isVaultUnlocked, 
    changePassphrase, 
    exportBackup, 
    importBackup, 
    wipeAllData 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'security' | 'backup' | 'danger'>('security');
  
  // Passphrase state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  // Backup restore state
  const [backupFile, setBackupFile] = useState<File | null>(null);
  const [backupText, setBackupText] = useState('');
  const [importError, setImportError] = useState('');
  const [isRestoring, setIsRestoring] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Danger zone state
  const [wipeConfirm, setWipeConfirm] = useState('');
  const [wipeError, setWipeError] = useState('');

  if (!isOpen) return null;

  const handleTabChange = (tab: 'security' | 'backup' | 'danger') => {
    setActiveTab(tab);
    // Clear errors when switching tabs
    setPassError('');
    setImportError('');
    setWipeError('');
  };

  const handlePassphraseChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');

    if (!currentPass || !newPass || !confirmPass) {
      setPassError('All passphrase fields are required.');
      return;
    }

    if (newPass.length < 4) {
      setPassError('New passphrase must be at least 4 characters long.');
      return;
    }

    if (newPass !== confirmPass) {
      setPassError('New passphrases do not match.');
      return;
    }

    setIsChangingPass(true);
    const success = await changePassphrase(currentPass, newPass);
    setIsChangingPass(false);

    if (success) {
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      onClose();
    } else {
      setPassError('Incorrect current passphrase. Attempt logged.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      setImportError('Please select a valid JSON backup file.');
      return;
    }

    setBackupFile(file);
    setImportError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      setBackupText(event.target?.result as string || '');
    };
    reader.onerror = () => {
      setImportError('Failed to read backup file.');
    };
    reader.readAsText(file);
  };

  const handleRestore = async () => {
    if (!backupText) {
      setImportError('No backup file selected.');
      return;
    }

    setIsRestoring(true);
    const success = await importBackup(backupText);
    setIsRestoring(false);

    if (success) {
      setBackupFile(null);
      setBackupText('');
      onClose();
    }
  };

  const handleWipe = () => {
    setWipeError('');
    if (wipeConfirm.trim().toUpperCase() !== 'WIPE') {
      setWipeError('Please type WIPE to confirm.');
      return;
    }

    wipeAllData();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-2xl transform transition-all duration-300 flex flex-col max-h-[85vh]">
        
        {/* Glow accent */}
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />

        {/* Modal Header */}
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-900 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Vault Administration Settings
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Configure credentials, backups, and security boundaries.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-550 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-900 px-4">
          <button
            onClick={() => handleTabChange('security')}
            className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'security'
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            Passphrase
          </button>
          <button
            onClick={() => handleTabChange('backup')}
            className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'backup'
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            Backup & Restore
          </button>
          <button
            onClick={() => handleTabChange('danger')}
            className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'danger'
                ? 'border-rose-500 text-rose-600 dark:text-rose-455'
                : 'border-transparent text-zinc-500 hover:text-rose-500 dark:hover:text-rose-400'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Danger Zone
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          
          {/* SECURITY TAB */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              {!isVaultUnlocked ? (
                <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-xl p-4 flex gap-3 text-amber-800 dark:text-amber-300">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <div>
                    <h4 className="font-semibold text-sm">Vault Decryption Required</h4>
                    <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                      You must unlock your cryptographic vault from the main dashboard before you can change your security passphrase.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePassphraseChange} className="space-y-4">
                  <div className="bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900 rounded-xl p-4 flex gap-3 text-indigo-850 dark:text-indigo-300">
                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="text-xs leading-normal">
                      Changing your passphrase will derive a new master key using a fresh PBKDF2 salt, and automatically re-encrypt all secure tasks locally.
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                      Current Passphrase
                    </label>
                    <input
                      type="password"
                      value={currentPass}
                      onChange={(e) => setCurrentPass(e.target.value)}
                      disabled={isChangingPass}
                      className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-850 dark:text-zinc-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                        New Passphrase
                      </label>
                      <input
                        type="password"
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        disabled={isChangingPass}
                        className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-850 dark:text-zinc-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                        Confirm New Passphrase
                      </label>
                      <input
                        type="password"
                        value={confirmPass}
                        onChange={(e) => setConfirmPass(e.target.value)}
                        disabled={isChangingPass}
                        className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-850 dark:text-zinc-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {passError && (
                    <p className="text-rose-650 dark:text-rose-400 text-xs font-medium flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {passError}
                    </p>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isChangingPass}
                      className="w-full sm:w-auto bg-indigo-650 hover:bg-indigo-600 text-white font-medium px-6 py-2.5 rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isChangingPass ? (
                        <>
                          <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Re-encrypting Vault...
                        </>
                      ) : (
                        'Update Passphrase'
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* BACKUP TAB */}
          {activeTab === 'backup' && (
            <div className="space-y-6">
              
              {/* EXPORT SECTION */}
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <span className="w-5 h-5 bg-indigo-50 dark:bg-indigo-950/50 rounded-lg flex items-center justify-center text-indigo-550 dark:text-indigo-400 font-bold text-xs">1</span>
                  Export Vault Backup
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Download a localized backup of your cryptographic vault state. This file includes your secure ciphertexts, salts, and passphrase verification blocks. Plaintext data is never written into the export.
                </p>
                <button
                  type="button"
                  onClick={exportBackup}
                  className="bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v12m0 0l-3-3m3 3l3-3m-8 5h10M4 17h16" />
                  </svg>
                  Download Cryptographic JSON
                </button>
              </div>

              <div className="border-t border-zinc-200 dark:border-zinc-900 my-4" />

              {/* IMPORT SECTION */}
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <span className="w-5 h-5 bg-indigo-50 dark:bg-indigo-950/50 rounded-lg flex items-center justify-center text-indigo-550 dark:text-indigo-400 font-bold text-xs">2</span>
                  Import Vault Backup
                </h4>
                <p className="text-xs text-rose-500 font-semibold leading-relaxed bg-rose-50 dark:bg-rose-950/10 p-3 rounded-lg border border-rose-100 dark:border-rose-900/30">
                  CRITICAL WARNING: Restoring a backup overwrites all local tasks, credentials, and configuration currently on this browser. This cannot be undone.
                </p>
                
                <div className="space-y-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".json"
                    className="hidden"
                  />
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 text-center cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/30 hover:border-indigo-400/50 transition-all flex flex-col items-center justify-center gap-2"
                  >
                    <svg className="w-8 h-8 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {backupFile ? (
                      <div className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                        {backupFile.name} ({(backupFile.size / 1024).toFixed(2)} KB)
                      </div>
                    ) : (
                      <>
                        <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Click to select backup JSON</div>
                        <div className="text-[10px] text-zinc-400">Only .json backups generated by FortressTodo are supported</div>
                      </>
                    )}
                  </div>

                  {importError && (
                    <p className="text-rose-650 dark:text-rose-400 text-xs font-medium flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {importError}
                    </p>
                  )}

                  {backupFile && (
                    <button
                      type="button"
                      disabled={isRestoring}
                      onClick={handleRestore}
                      className="bg-rose-600 hover:bg-rose-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
                    >
                      {isRestoring ? 'Importing...' : 'Restore Backup & Lock'}
                    </button>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* DANGER ZONE TAB */}
          {activeTab === 'danger' && (
            <div className="space-y-6">
              <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-250 dark:border-rose-900 rounded-2xl p-5 space-y-4">
                <div className="flex gap-3 text-rose-800 dark:text-rose-300">
                  <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div>
                    <h4 className="font-bold text-sm text-rose-900 dark:text-rose-200">Self-Destruct / Wipe Entire Vault</h4>
                    <p className="text-xs text-rose-700 dark:text-rose-400 leading-relaxed mt-1">
                      Wiping the vault completely destroys all persistent storage records on this browser. All task descriptions, categories, salts, and verification locks will be deleted instantly.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <label className="block text-xs font-semibold text-rose-700 dark:text-rose-300 uppercase tracking-wider">
                    Type WIPE to confirm self-destruction:
                  </label>
                  <input
                    type="text"
                    value={wipeConfirm}
                    onChange={(e) => setWipeConfirm(e.target.value)}
                    placeholder="WIPE"
                    className="w-full bg-white dark:bg-zinc-950 border border-rose-300 dark:border-rose-900 text-rose-800 dark:text-rose-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 uppercase placeholder:text-zinc-350 dark:placeholder:text-zinc-700"
                  />
                  {wipeError && (
                    <p className="text-rose-650 dark:text-rose-455 text-xs font-medium">
                      {wipeError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleWipe}
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-lg hover:shadow-rose-600/30 cursor-pointer"
                  >
                    Permanently Wipe & Erase Data
                  </button>
                </div>
              </div>

              {/* Automatic wipe information */}
              <div className="bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-900 rounded-xl p-4 flex gap-3 text-zinc-500 dark:text-zinc-400">
                <svg className="w-5 h-5 text-zinc-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="text-xs leading-relaxed">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">Automated Wipe Mechanism:</span> FortressTodo includes a local defense layer. Typing an incorrect passphrase 5 consecutive times will trigger this self-destruction trigger automatically.
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
