'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import Link from 'next/link';

export default function SignupPage() {
  const { user, signup } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [generatedKey, setGeneratedKey] = useState('');
  const [error, setError] = useState('');

  // Auto-redirect if already authenticated
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  // Generate a mock secure master key for the user
  const handleGenerateKey = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let key = '';
    for (let i = 0; i < 16; i++) {
      key += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setGeneratedKey(key);
    setPassphrase(key);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !name.trim() || !loginPassword.trim() || !passphrase.trim()) {
      setError('Please fill in all fields to register.');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (loginPassword.length < 6) {
      setError('Login password must be at least 6 characters.');
      return;
    }

    if (passphrase.length < 8) {
      setError('Vault Passphrase must be at least 8 characters long for adequate entropy.');
      return;
    }

    const success = await signup(email, name, loginPassword, passphrase);
    if (success) {
      router.push('/dashboard');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-black text-zinc-100 items-center justify-center px-4 relative overflow-hidden">
      
      {/* Background radial highlights */}
      <div className="absolute top-1/3 left-1/3 -translate-x-1/2 w-[300px] h-[300px] bg-violet-500/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 translate-x-1/2 w-[250px] h-[250px] bg-indigo-600/5 rounded-full blur-[65px] pointer-events-none" />

      {/* Card container */}
      <div className="relative w-full max-w-md bg-zinc-950 border border-zinc-900 rounded-2xl p-6 sm:p-8 shadow-2xl">
        
        {/* Glow accent */}
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />

        {/* Brand */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-violet-500/20 mb-3">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-100">
            Initialize Workspace
          </h2>
          <p className="text-xs text-zinc-500 mt-1 uppercase tracking-wider font-semibold">
            Create user keys & Vault Passphrase
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 bg-rose-950/40 border border-rose-500/20 rounded-xl text-rose-455 text-xs font-semibold flex items-center gap-2">
              <svg className="w-4 h-4 text-rose-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {error}
            </div>
          )}

          <div>
            <label htmlFor="reg-name" className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Username / Name
            </label>
            <input
              type="text"
              id="reg-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Sumit Kumar"
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-indigo-500 text-zinc-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-650"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Secure Email Address
            </label>
            <input
              type="email"
              id="reg-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sumit@secureworkspace.com"
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-indigo-500 text-zinc-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-650"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Workspace Login Password
            </label>
            <input
              type="password"
              id="reg-password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-indigo-500 text-zinc-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-650"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="reg-passphrase" className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                Vault Master Passphrase
              </label>
              <button
                type="button"
                onClick={handleGenerateKey}
                className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-wider flex items-center gap-1 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                Auto Generate
              </button>
            </div>
            <input
              type="text"
              id="reg-passphrase"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Enter minimum 8 chars for vault encryption"
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-indigo-500 text-zinc-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-650 font-mono"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-violet-600 to-indigo-650 hover:from-violet-500 hover:to-indigo-600 text-white font-semibold py-3 rounded-xl text-sm shadow-md hover:shadow-violet-550/15 hover:scale-[1.005] active:scale-[0.99] transition-all focus:outline-none mt-4 cursor-pointer"
          >
            Create Vault & Initialize Workspace
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-zinc-550 border-t border-zinc-900 pt-5">
          Already registered?{' '}
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
            Access existing vault
          </Link>
        </div>

      </div>
    </div>
  );
}
