'use client';

import React from 'react';
import { useApp } from '../context/AppContext';

export default function TodoStats() {
  const { todos } = useApp();

  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const secure = todos.filter((t) => t.encrypted).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      
      {/* Total Card */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-900 rounded-xl p-5 shadow-sm relative overflow-hidden transition-colors duration-300">
        <div className="absolute right-4 top-4 text-zinc-200 dark:text-zinc-800 transition-colors duration-300">
          <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
        </div>
        <span className="block text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
          Total Workspace Tasks
        </span>
        <span className="block text-3xl font-bold text-zinc-900 dark:text-zinc-150 mt-1.5 font-mono">
          {total}
        </span>
        <span className="block text-xs text-zinc-500 dark:text-zinc-400 mt-2">
          Active: <span className="text-zinc-800 dark:text-zinc-200 font-semibold">{total - completed}</span> • Completed: <span className="text-zinc-800 dark:text-zinc-200 font-semibold">{completed}</span>
        </span>
      </div>

      {/* Completion Rate Card */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-900 rounded-xl p-5 shadow-sm relative overflow-hidden transition-colors duration-300">
        <div className="absolute right-4 top-4 text-zinc-200 dark:text-zinc-800 transition-colors duration-300">
          <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <span className="block text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
          Task Velocity / Progress
        </span>
        <span className="block text-3xl font-bold text-indigo-650 dark:text-indigo-400 mt-1.5 font-mono">
          {completionRate}%
        </span>
        <div className="mt-3.5 h-1.5 w-full bg-zinc-100 dark:bg-zinc-900 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-500" 
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* Secure Crypt Vault Card */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-900 rounded-xl p-5 shadow-sm relative overflow-hidden transition-colors duration-300">
        <div className="absolute right-4 top-4 text-zinc-200 dark:text-zinc-800 transition-colors duration-300">
          <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <span className="block text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
          Encrypted Secure Items
        </span>
        <span className="block text-3xl font-bold text-amber-600 dark:text-amber-500 mt-1.5 font-mono">
          {secure}
        </span>
        <span className="block text-xs text-zinc-500 dark:text-zinc-400 mt-2 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          Zero-knowledge vault protection active
        </span>
      </div>

    </div>
  );
}
