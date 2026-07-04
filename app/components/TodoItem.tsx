'use client';

import React, { useState } from 'react';
import { useApp, Todo } from '../context/AppContext';
import VaultModal from './VaultModal';

interface TodoItemProps {
  todo: Todo;
}

export default function TodoItem({ todo }: TodoItemProps) {
  const { isVaultUnlocked, toggleTodo, deleteTodo, updateTodo, decryptedTodos } = useApp();
  const [isVaultModalOpen, setIsVaultModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const isLocked = todo.encrypted && !isVaultUnlocked;

  // Derive decrypted display text
  const displayTitle = todo.encrypted && isVaultUnlocked && decryptedTodos[todo.id]
    ? decryptedTodos[todo.id].title
    : todo.title;

  const displayDesc = todo.encrypted && isVaultUnlocked && decryptedTodos[todo.id]
    ? decryptedTodos[todo.id].description
    : todo.description;

  const handleStartEdit = () => {
    setEditTitle(displayTitle);
    setEditDesc(displayDesc || '');
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!editTitle.trim()) return;
    updateTodo(todo.id, { title: editTitle, description: editDesc });
    setIsEditing(false);
  };

  const handleToggleSubtask = (subtaskId: string) => {
    const subtasks = todo.subtasks || [];
    const updated = subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s);
    updateTodo(todo.id, { subtasks: updated });
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    const subtasks = todo.subtasks || [];
    const newSubtask = {
      id: Math.random().toString(36).substring(2, 9),
      title: newSubtaskTitle.trim(),
      completed: false
    };
    updateTodo(todo.id, { subtasks: [...subtasks, newSubtask] });
    setNewSubtaskTitle('');
  };

  const handleDeleteSubtask = (subtaskId: string) => {
    const subtasks = todo.subtasks || [];
    const updated = subtasks.filter(s => s.id !== subtaskId);
    updateTodo(todo.id, { subtasks: updated });
  };

  const subtasks = todo.subtasks || [];
  const completedSubtasks = subtasks.filter(s => s.completed).length;
  const progressPercent = subtasks.length > 0 ? Math.round((completedSubtasks / subtasks.length) * 100) : 0;

  // Badges color configuration mapping
  const categoryColors = {
    Personal: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20',
    Work: 'bg-sky-50 dark:bg-sky-500/10 text-sky-650 dark:text-sky-400 border-sky-200 dark:border-sky-500/20',
    Finance: 'bg-violet-50 dark:bg-violet-500/10 text-violet-650 dark:text-violet-400 border-violet-200 dark:border-violet-500/20',
    Secure: 'bg-amber-50 dark:bg-amber-500/10 text-amber-650 dark:text-amber-400 border-amber-200 dark:border-amber-500/20',
  };

  const priorityColors = {
    Low: 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700/50',
    Medium: 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-650 dark:text-cyan-400 border-cyan-200 dark:border-cyan-500/20',
    High: 'bg-rose-50 dark:bg-rose-500/10 text-rose-650 dark:text-rose-400 border-rose-200 dark:border-rose-500/20',
  };

  return (
    <div className={`group relative border transition-all duration-300 shadow-sm overflow-hidden rounded-xl p-5 ${
      todo.completed 
        ? 'border-zinc-200 dark:border-zinc-900 bg-zinc-50/40 dark:bg-zinc-950/40' 
        : isLocked 
          ? 'border-amber-500/30 dark:border-amber-500/20 bg-white dark:bg-zinc-950/90 shadow-sm shadow-amber-500/5' 
          : 'border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-950 hover:border-zinc-350 dark:hover:border-zinc-800'
    }`}>
      
      {/* Encryption overlay design for locked tasks */}
      {isLocked ? (
        <div className="flex flex-col items-center justify-center py-4 text-center">
          <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 flex items-center justify-center text-amber-600 dark:text-amber-500 mb-3 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
            <svg className="w-5 h-5 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-300 tracking-wide">Encrypted Task Locked</span>
          <span className="text-xs text-zinc-555 dark:text-zinc-400 max-w-[200px] mt-1 mb-4 leading-normal">
            Decrypt the Secure Vault to view this task.
          </span>
          <button
            onClick={() => setIsVaultModalOpen(true)}
            className="px-4 py-1.5 rounded-lg bg-amber-650 hover:bg-amber-600 text-white dark:bg-amber-500/10 dark:hover:bg-amber-500 dark:text-amber-400 dark:hover:text-black border border-transparent dark:border-amber-500/25 dark:hover:border-transparent text-xs font-semibold tracking-wide transition-all shadow-md cursor-pointer"
          >
            Unlock Item
          </button>
          
          <VaultModal isOpen={isVaultModalOpen} onClose={() => setIsVaultModalOpen(false)} />
        </div>
      ) : (
        <div className="flex items-start gap-4">
          
          {/* Checkbox circle selector */}
          <button
            onClick={() => toggleTodo(todo.id)}
            disabled={isEditing}
            className={`flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer mt-1 ${
              todo.completed
                ? 'bg-indigo-650 border-indigo-650 text-white shadow-sm shadow-indigo-650/20'
                : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 group-hover:border-zinc-450 dark:group-hover:border-zinc-500'
            }`}
          >
            {todo.completed && (
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>

          {/* Core content */}
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-sm text-zinc-800 dark:text-zinc-150 focus:outline-none focus:border-indigo-500"
                />
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows={2}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-650 dark:text-zinc-300 focus:outline-none focus:border-indigo-500"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-2.5 py-1 rounded text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-3 py-1 rounded bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-semibold cursor-pointer shadow-md"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className={`text-sm sm:text-base font-semibold truncate ${
                    todo.completed ? 'text-zinc-405 dark:text-zinc-500 line-through font-normal' : 'text-zinc-850 dark:text-zinc-150'
                  }`}>
                    {displayTitle}
                  </h4>
                  {todo.encrypted && (
                    <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/20 text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider">
                      <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                      </svg>
                      Vaulted
                    </span>
                  )}
                </div>
                
                {displayDesc && (
                  <p className={`text-xs sm:text-sm mt-1 mb-3 leading-relaxed break-words ${
                    todo.completed ? 'text-zinc-400 dark:text-zinc-550' : 'text-zinc-650 dark:text-zinc-400'
                  }`}>
                    {displayDesc}
                  </p>
                )}

                {/* Meta details: categories, priority, and date */}
                <div className="flex items-center gap-2 flex-wrap text-[10px] sm:text-xs">
                  <span className={`px-2 py-0.5 rounded-full border font-medium ${categoryColors[todo.category]}`}>
                    {todo.category}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full border font-medium ${priorityColors[todo.priority]}`}>
                    {todo.priority}
                  </span>
                  {todo.due && (
                    <span className="text-zinc-550 flex items-center gap-1 font-mono">
                      <svg className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-650" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {todo.due}
                    </span>
                  )}
                </div>

                {/* Subtasks / Checklist section */}
                {!isEditing && (
                  <div className="mt-4 pt-4 border-t border-zinc-150 dark:border-zinc-900">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-450 uppercase tracking-wider">
                        Checklist ({completedSubtasks}/{subtasks.length})
                      </span>
                      {subtasks.length > 0 && (
                        <span className="text-[10px] font-semibold text-zinc-500 font-mono">
                          {progressPercent}%
                        </span>
                      )}
                    </div>

                    {subtasks.length > 0 && (
                      <div className="w-full bg-zinc-100 dark:bg-zinc-900 h-1 rounded-full mb-3 overflow-hidden">
                        <div 
                          className="bg-indigo-500 h-full transition-all duration-300"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    )}

                    <div className="space-y-2 mb-3">
                      {subtasks.map((st) => (
                        <div key={st.id} className="flex items-center justify-between group/subtask gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <button
                              type="button"
                              onClick={() => handleToggleSubtask(st.id)}
                              className={`w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 cursor-pointer ${
                                st.completed
                                  ? 'bg-indigo-650 border-indigo-650 text-white'
                                  : 'border-zinc-300 dark:border-zinc-700 bg-transparent'
                              }`}
                            >
                              {st.completed && (
                                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </button>
                            <span className={`text-xs truncate ${st.completed ? 'text-zinc-400 line-through' : 'text-zinc-650 dark:text-zinc-300'}`}>
                              {st.title}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteSubtask(st.id)}
                            className="text-zinc-400 hover:text-rose-605 opacity-0 group-hover/subtask:opacity-100 transition-opacity cursor-pointer p-0.5"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>

                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAddSubtask(e);
                      }} 
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        placeholder="Add checklist item..."
                        value={newSubtaskTitle}
                        onChange={(e) => setNewSubtaskTitle(e.target.value)}
                        className="flex-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-205 focus:outline-none focus:border-indigo-500 placeholder:text-zinc-450 dark:placeholder:text-zinc-650"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-850 text-zinc-600 dark:text-zinc-350 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Add
                      </button>
                    </form>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Quick actions edit/delete (show on hover on large displays) */}
          {!isEditing && (
            <div className="flex gap-1.5 self-start sm:opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={handleStartEdit}
                className="p-1 rounded-lg text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all cursor-pointer"
                title="Edit task"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="p-1 rounded-lg text-zinc-400 dark:text-zinc-500 hover:text-rose-600 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all cursor-pointer"
                title="Delete task"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          )}

        </div>
      )}

    </div>
  );
}

