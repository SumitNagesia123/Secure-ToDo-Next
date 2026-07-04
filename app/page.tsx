'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useApp } from './context/AppContext';

export default function Home() {
  const { user } = useApp();

  return (
    <div className="flex flex-col min-h-screen bg-black text-zinc-100 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Navbar Header */}
      <header className="sticky top-0 z-40 bg-black/70 backdrop-blur-md border-b border-zinc-900 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-semibold">
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <span className="font-semibold text-zinc-200 text-sm tracking-wide sm:text-base">
              Fortress<span className="text-indigo-400">Todo</span>
            </span>
          </div>

          <div>
            <Link 
              href={user ? "/dashboard" : "/login"}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-650 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-550/15 transition-all cursor-pointer"
            >
              {user ? "Open Dashboard" : "Access Workspace"}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden px-4 py-20 text-center">
        
        {/* Decorative Glowing Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-[300px] h-[300px] bg-violet-600/5 rounded-full blur-[80px] pointer-events-none" />

        <div className="max-w-3xl mx-auto space-y-6 z-10">
          
          {/* Security Banner */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/40 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase tracking-widest mx-auto">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Military-Grade Task Vault
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.15]">
            Zero-Knowledge <br />
            <span className="bg-gradient-to-r from-indigo-400 via-indigo-200 to-violet-400 bg-clip-text text-transparent">
              Task Management
            </span>
          </h1>

          <p className="max-w-xl text-sm sm:text-lg text-zinc-400 leading-relaxed mx-auto">
            Secure your sensitive deliverables, API backups, and daily routines behind a client-encrypted vault. Your keys, your tasks. Completely private.
          </p>

          {/* Call to Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href={user ? "/dashboard" : "/login"}
              className="w-full sm:w-auto px-6 h-12 flex items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-550 text-white font-semibold text-sm transition-all shadow-md shadow-indigo-600/20 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              Initialize Vault
            </Link>
            <Link
              href="/signup"
              className="w-full sm:w-auto px-6 h-12 flex items-center justify-center rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 font-semibold text-sm transition-all cursor-pointer"
            >
              Create Account keys
            </Link>
          </div>

        </div>

        {/* Features Grid */}
        <section className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mt-28 z-10 w-full">
          
          {/* Feature 1 */}
          <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-6 text-left hover:border-zinc-800 transition-all">
            <div className="w-10 h-10 rounded-xl bg-indigo-950/50 border border-indigo-500/25 flex items-center justify-center text-indigo-400 mb-4">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-zinc-150 mb-2">Zero-Knowledge Encryption</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Task payloads marked for encryption remain completely encrypted inside your browser storage. Decrypts only on-demand with your local passphrase.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-6 text-left hover:border-zinc-800 transition-all">
            <div className="w-10 h-10 rounded-xl bg-violet-950/50 border border-violet-500/25 flex items-center justify-center text-violet-400 mb-4">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-zinc-150 mb-2">Productivity Analytics</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Track completion rates, active work items, and task velocity indicators on a streamlined dashboard layout designed for high efficiency.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-6 text-left hover:border-zinc-800 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/50 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mb-4">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-zinc-150 mb-2">Zero Database Storage</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Maintained entirely inside local storage containers. No credentials, tokens, or plaintext descriptions ever hit external cloud databases.
            </p>
          </div>

        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-6 text-center text-xs text-zinc-600">
        &copy; {new Date().getFullYear()} FortressTodo Inc. Secure workspace, all rights reserved.
      </footer>
    </div>
  );
}
