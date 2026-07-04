'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import Navbar from '../components/Navbar';
import TodoStats from '../components/TodoStats';
import NewTodoForm from '../components/NewTodoForm';
import TodoItem from '../components/TodoItem';
import SecretsCabinet from '../components/SecretsCabinet';
import AuditLogPanel from '../components/AuditLogPanel';

type CategoryFilter = 'All' | 'Personal' | 'Work' | 'Finance' | 'Secure';
type SortOption = 'newest' | 'due' | 'priority' | 'status';

export default function DashboardPage() {
  const { user, todos, isLoading, decryptedTodos, isVaultUnlocked } = useApp();
  const router = useRouter();

  // Active view tab
  const [activeTab, setActiveTab] = useState<'tasks' | 'secrets' | 'audit'>('tasks');

  // Filters state
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  // Protect route - if not logged in, redirect to login
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen bg-white dark:bg-black items-center justify-center text-zinc-500 dark:text-zinc-400 transition-colors duration-300">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-550">
            Initializing Protected Vault...
          </span>
        </div>
      </div>
    );
  }

  // Categories helper list
  const categories: CategoryFilter[] = ['All', 'Personal', 'Work', 'Finance', 'Secure'];

  // Filter & search todos
  const filteredTodos = todos
    .filter((todo) => {
      const matchesCategory = selectedCategory === 'All' || todo.category === selectedCategory;
      
      const title = todo.encrypted && isVaultUnlocked && decryptedTodos[todo.id]
        ? decryptedTodos[todo.id].title
        : todo.title;
      const description = todo.encrypted && isVaultUnlocked && decryptedTodos[todo.id]
        ? decryptedTodos[todo.id].description
        : todo.description;

      const matchesSearch = 
        title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'due') {
        if (!a.due) return 1;
        if (!b.due) return -1;
        return new Date(a.due).getTime() - new Date(b.due).getTime();
      }
      if (sortBy === 'priority') {
        const priorityWeight = { High: 3, Medium: 2, Low: 1 };
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      if (sortBy === 'status') {
        return (a.completed ? 1 : 0) - (b.completed ? 0 : 1);
      }
      return 0;
    });

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-black text-zinc-800 dark:text-zinc-150 transition-colors duration-300">
      
      {/* Interactive Global Navbar */}
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4 border-b border-zinc-200 dark:border-zinc-900 pb-6 transition-colors duration-300">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              Secure Workspace
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 font-mono">
                Decentralized
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Decrypted access session active for <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{user.name}</span>.
            </p>
          </div>
          <div className="text-right text-[10px] sm:text-xs text-zinc-550 dark:text-zinc-500 font-mono self-start sm:self-center">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-900 mb-6 gap-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'tasks'
                ? 'border-indigo-500 text-indigo-650 dark:text-indigo-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
            </svg>
            Tasks & Checklists
          </button>
          <button
            onClick={() => setActiveTab('secrets')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'secrets'
                ? 'border-indigo-500 text-indigo-650 dark:text-indigo-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            Secrets Locker
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'audit'
                ? 'border-indigo-500 text-indigo-650 dark:text-indigo-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Security Audit Logs
          </button>
        </div>

        {activeTab === 'tasks' && (
          <>
            {/* Dynamic Statistics Cards */}
            <TodoStats />

            {/* Add New Task component */}
            <NewTodoForm />

            {/* Search, Filter, Sort Controls bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-xl p-4 mb-6 transition-colors duration-300">
              
              {/* Tab Filters */}
              <div className="flex gap-1.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all border whitespace-nowrap ${
                      selectedCategory === cat
                        ? 'bg-indigo-50 dark:bg-indigo-650/10 text-indigo-650 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30'
                        : 'bg-transparent text-zinc-500 dark:text-zinc-400 border-transparent hover:text-zinc-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search Inputs & Sort Selection */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                
                {/* Search Input bar */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search vault tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 rounded-lg pl-9 pr-3.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-indigo-500 placeholder:text-zinc-450 dark:placeholder:text-zinc-650"
                  />
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>

                {/* Sort Selection dropdown */}
                <div className="flex items-center gap-2">
                  <label htmlFor="todo-sorting" className="text-[10px] font-bold text-zinc-500 dark:text-zinc-550 uppercase tracking-wider whitespace-nowrap">
                    Sort By
                  </label>
                  <select
                    id="todo-sorting"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="bg-white dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none cursor-pointer"
                  >
                    <option value="newest">Newest</option>
                    <option value="due">Due Date</option>
                    <option value="priority">Priority</option>
                    <option value="status">Status</option>
                  </select>
                </div>

              </div>

            </div>

            {/* Task lists container */}
            <div className="space-y-4">
              {filteredTodos.length > 0 ? (
                filteredTodos.map((todo) => <TodoItem key={todo.id} todo={todo} />)
              ) : (
                <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 border-dashed rounded-2xl py-14 text-center transition-colors duration-300">
                  <div className="w-12 h-12 rounded-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 dark:text-zinc-505 mx-auto mb-4">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    Workspace Empty
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-550 mt-1 max-w-[280px] mx-auto leading-normal">
                    {searchQuery || selectedCategory !== 'All'
                      ? 'No tasks match the active filters or search terms.'
                      : 'Get started by creating a new task and configuring security settings above.'}
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'secrets' && (
          <SecretsCabinet />
        )}

        {activeTab === 'audit' && (
          <AuditLogPanel />
        )}

      </main>
    </div>
  );
}
