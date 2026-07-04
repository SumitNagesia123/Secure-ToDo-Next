'use client';

import React, { useState } from 'react';
import { useApp, AuditEvent } from '../context/AppContext';

export default function AuditLogPanel() {
  const { auditLogs } = useApp();
  const [filterType, setFilterType] = useState<'all' | 'security' | 'info' | 'warning'>('all');
  const [query, setQuery] = useState('');

  // Sort logs: newest first
  const sortedLogs = [...auditLogs].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const filteredLogs = sortedLogs.filter((log) => {
    const matchesType = filterType === 'all' || log.type === filterType;
    const matchesQuery = 
      log.action.toLowerCase().includes(query.toLowerCase()) || 
      log.details.toLowerCase().includes(query.toLowerCase());
    return matchesType && matchesQuery;
  });

  const getLogTypeBadge = (type: AuditEvent['type']) => {
    switch (type) {
      case 'security':
        return (
          <span className="text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/40 text-violet-650 dark:text-violet-400 border border-violet-100 dark:border-violet-900/30">
            Security
          </span>
        );
      case 'warning':
        return (
          <span className="text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-rose-50 dark:bg-rose-950/40 text-rose-650 dark:text-rose-450 border border-rose-100 dark:border-rose-900/30">
            Warning
          </span>
        );
      case 'info':
      default:
        return (
          <span className="text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
            Info
          </span>
        );
    }
  };

  const getLogDotColor = (type: AuditEvent['type']) => {
    switch (type) {
      case 'security':
        return 'bg-violet-500 ring-violet-500/20';
      case 'warning':
        return 'bg-rose-500 ring-rose-500/20';
      case 'info':
      default:
        return 'bg-indigo-500 ring-indigo-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
          </svg>
          Security Audit Log
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          Chronological record of cryptographic events, vault actions, and login activities in this workspace.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-xl p-4 shadow-sm">
        {/* Category Selector */}
        <div className="flex gap-1">
          {(['all', 'security', 'info', 'warning'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer border transition-all ${
                filterType === type
                  ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200'
                  : 'bg-transparent text-zinc-500 dark:text-zinc-450 border-transparent hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Filter audit events..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 rounded-lg pl-9 pr-3.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-indigo-500"
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-450" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Audit Timeline */}
      {filteredLogs.length > 0 ? (
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-2xl p-6 shadow-sm">
          <div className="relative border-l border-zinc-150 dark:border-zinc-850 pl-6 ml-2.5 space-y-6">
            {filteredLogs.map((log) => (
              <div key={log.id} className="relative animate-in fade-in duration-200">
                {/* Timeline Node Dot */}
                <div className={`absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full ring-4 ${getLogDotColor(log.type)}`} />
                
                {/* Event Details */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-205">
                      {log.action}
                    </h4>
                    {getLogTypeBadge(log.type)}
                  </div>
                  <span className="text-[10px] text-zinc-450 dark:text-zinc-500 font-mono">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                  {log.details}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 border-dashed rounded-2xl py-14 text-center">
          <div className="w-12 h-12 rounded-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 dark:text-zinc-650 mx-auto mb-4">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">No Events Found</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-550 mt-1 max-w-[280px] mx-auto leading-normal">
            No audit events matched your active query. Try clearing filters or changing search keywords.
          </p>
        </div>
      )}
    </div>
  );
}
