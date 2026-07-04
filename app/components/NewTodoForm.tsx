'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function NewTodoForm() {
  const { addTodo } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  
  // Fields state
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState<'Personal' | 'Work' | 'Finance' | 'Secure'>('Personal');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [due, setDue] = useState('');
  const [encrypted, setEncrypted] = useState(false);

  // Auto-toggle encrypt toggle when Secure category is chosen
  useEffect(() => {
    if (category === 'Secure') {
      setEncrypted(true);
    }
  }, [category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await addTodo({
      title: title.trim(),
      description: desc.trim(),
      category,
      priority,
      due,
      encrypted,
    });

    // Reset fields
    setTitle('');
    setDesc('');
    setCategory('Personal');
    setPriority('Medium');
    setDue('');
    setEncrypted(false);
    setIsOpen(false);
  };

  return (
    <div className="bg-white dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-900 rounded-xl overflow-hidden shadow-sm mb-6 transition-all duration-300">
      
      {/* Header bar / toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              Create New Secure Task
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Add details, set dates, and protect sensitive items.
            </p>
          </div>
        </div>
        <svg 
          className={`w-5 h-5 text-zinc-400 dark:text-zinc-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Form content */}
      {isOpen && (
        <form onSubmit={handleSubmit} className="p-5 border-t border-zinc-200 dark:border-zinc-900 bg-zinc-50/30 dark:bg-zinc-950/60 space-y-4 transition-colors duration-300">
          
          {/* Title */}
          <div>
            <label htmlFor="todo-title" className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              id="todo-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Back up database keys"
              required
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-650"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="todo-desc" className="block text-[10px] font-bold text-zinc-550 dark:text-zinc-500 uppercase tracking-wider mb-2">
              Description / Notes
            </label>
            <textarea
              id="todo-desc"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Provide a detailed description of the task..."
              rows={3}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-650"
            />
          </div>

          {/* Category, Priority, and Due Date Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Category selection */}
            <div>
              <label htmlFor="todo-category" className="block text-[10px] font-bold text-zinc-550 dark:text-zinc-500 uppercase tracking-wider mb-2">
                Category
              </label>
              <select
                id="todo-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="Personal">Personal</option>
                <option value="Work">Work</option>
                <option value="Finance">Finance</option>
                <option value="Secure">Secure (Auto Encrypt)</option>
              </select>
            </div>

            {/* Priority selection */}
            <div>
              <label htmlFor="todo-priority" className="block text-[10px] font-bold text-zinc-550 dark:text-zinc-500 uppercase tracking-wider mb-2">
                Priority
              </label>
              <select
                id="todo-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            {/* Due date picker */}
            <div>
              <label htmlFor="todo-due" className="block text-[10px] font-bold text-zinc-550 dark:text-zinc-500 uppercase tracking-wider mb-2">
                Due Date
              </label>
              <input
                type="date"
                id="todo-due"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              />
            </div>

          </div>

          {/* Secure Vault Encrypted Toggle */}
          <div className="flex items-center justify-between bg-zinc-100/50 dark:bg-zinc-905/30 border border-zinc-200 dark:border-zinc-900 rounded-lg p-3">
            <div className="flex gap-2.5 items-start">
              <div className="text-amber-600 dark:text-amber-500 mt-0.5">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <span className="block text-xs font-semibold text-zinc-850 dark:text-zinc-200">
                  Zero-Knowledge Vault Encryption
                </span>
                <span className="block text-[10px] text-zinc-500 dark:text-zinc-550 leading-relaxed max-w-sm mt-0.5">
                  Encrypt this task with your vault passphrase. It will remain completely hidden until unlocked.
                </span>
              </div>
            </div>
            
            {/* Custom switch slider toggle */}
            <button
              type="button"
              onClick={() => {
                // If it is 'Secure' category, don't allow disabling encryption
                if (category === 'Secure') return;
                setEncrypted(!encrypted);
              }}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                encrypted ? 'bg-amber-500' : 'bg-zinc-200 dark:bg-zinc-800'
              } ${category === 'Secure' ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  encrypted ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-semibold rounded-lg shadow-md transition-colors cursor-pointer"
            >
              Add Task
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
