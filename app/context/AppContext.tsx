'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  deriveKey,
  encryptText,
  decryptText,
  createVerificationBlock,
  verifyKey,
  generateSalt,
  arrayBufferToBase64,
  base64ToArrayBuffer,
  hashPassword
} from '../utils/crypto';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Todo {
  id: string;
  title: string;
  description: string;
  category: 'Personal' | 'Work' | 'Finance' | 'Secure';
  priority: 'Low' | 'Medium' | 'High';
  due: string;
  encrypted: boolean;
  completed: boolean;
  createdAt: string;
  encryptedPayload?: string;
  iv?: string;
  subtasks?: Subtask[];
}

export interface SecretItem {
  id: string;
  label: string;
  value: string;
  encryptedPayload?: string;
  iv?: string;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  type: 'info' | 'warning' | 'security' | 'error';
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface AppContextType {
  user: { name: string; email: string } | null;
  todos: Todo[];
  secrets: SecretItem[];
  decryptedSecrets: Record<string, string>;
  auditLogs: AuditEvent[];
  isVaultUnlocked: boolean;
  decryptedTodos: Record<string, { title: string; description: string }>;
  toasts: Toast[];
  isLoading: boolean;
  theme: 'light' | 'dark';
  login: (email: string, passwordHash: string) => Promise<boolean>;
  signup: (email: string, name: string, passwordHash: string, passphrase?: string) => Promise<boolean>;
  logout: () => void;
  addTodo: (todo: Omit<Todo, 'id' | 'createdAt' | 'completed'>) => Promise<void>;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  updateTodo: (id: string, updatedFields: Partial<Todo>) => Promise<void>;
  addSecret: (label: string, value: string) => Promise<boolean>;
  deleteSecret: (id: string) => void;
  addAuditLog: (action: string, details: string, type: AuditEvent['type']) => void;
  unlockVault: (passkey: string) => Promise<boolean>;
  lockVault: () => void;
  showToast: (message: string, type: Toast['type']) => void;
  removeToast: (id: string) => void;
  toggleTheme: () => void;
  changePassphrase: (currentPass: string, newPass: string) => Promise<boolean>;
  exportBackup: () => void;
  importBackup: (backupJson: string) => Promise<boolean>;
  wipeAllData: () => void;
  failedAttempts: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface RegistryUser {
  name: string;
  email: string;
  loginPasswordHash: string;
  salt: string;
  vaultVerification: any;
  todos: Todo[];
  secrets?: SecretItem[];
  auditLogs?: AuditEvent[];
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isVaultUnlocked, setIsVaultUnlocked] = useState(false);
  const [decryptedTodos, setDecryptedTodos] = useState<Record<string, { title: string; description: string }>>({});
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [secrets, setSecrets] = useState<SecretItem[]>([]);
  const [decryptedSecrets, setDecryptedSecrets] = useState<Record<string, string>>({});
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>([]);

  // Load state from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('locktodo_user');
    const storedTodos = localStorage.getItem('locktodo_todos');
    const storedSecrets = localStorage.getItem('locktodo_secrets');
    const storedAuditLogs = localStorage.getItem('locktodo_audit_logs');
    const storedTheme = localStorage.getItem('locktodo_theme') as 'light' | 'dark' | null;

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // Set initial theme
    const activeTheme = storedTheme || 'dark';
    setTheme(activeTheme);
    if (activeTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    if (storedSecrets) {
      setSecrets(JSON.parse(storedSecrets));
    }
    if (storedAuditLogs) {
      setAuditLogs(JSON.parse(storedAuditLogs));
    }

    if (storedTodos) {
      setTodos(JSON.parse(storedTodos));
    } else {
      // Default sample todos to wow the user initially
      const sampleTodos: Todo[] = [
        {
          id: '1',
          title: 'Review quarterly architecture designs',
          description: 'Ensure the API models align with the security requirements of Next.js 16.',
          category: 'Work',
          priority: 'High',
          due: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          encrypted: false,
          completed: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          title: 'Secure API Vault Key Backup',
          description: 'Export and offline-store the primary master vault passphrase in a physical safety deposit box.',
          category: 'Secure',
          priority: 'High',
          due: new Date(Date.now() + 172800000).toISOString().split('T')[0],
          encrypted: true,
          completed: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: '3',
          title: 'Weekly subscription review',
          description: 'Review SaaS service bills and cancel unused SaaS development accounts.',
          category: 'Finance',
          priority: 'Medium',
          due: new Date(Date.now() + 259200000).toISOString().split('T')[0],
          encrypted: false,
          completed: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: '4',
          title: 'Plan weekend running session',
          description: 'Aim for a 10km trail run at the national park.',
          category: 'Personal',
          priority: 'Low',
          due: new Date(Date.now() + 432000000).toISOString().split('T')[0],
          encrypted: false,
          completed: false,
          createdAt: new Date().toISOString(),
        },
      ];
      setTodos(sampleTodos);
      localStorage.setItem('locktodo_todos', JSON.stringify(sampleTodos));
    }
    setIsLoading(false);
  }, []);

  // Session Inactivity Auto-Lock (5 minutes)
  useEffect(() => {
    if (!isVaultUnlocked) return;

    let timeoutId: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        lockVault();
        showToast('Vault locked automatically due to inactivity.', 'warning');
      }, 5 * 60 * 1000); // 5 minutes
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach((name) => document.addEventListener(name, resetTimer));

    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach((name) => document.removeEventListener(name, resetTimer));
    };
  }, [isVaultUnlocked]);

  // Update document classes and save theme when toggled
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('locktodo_theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    showToast(`Switched to ${nextTheme === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
  };

  // Helper to sync user state modifications back to local storage registry
  const syncToRegistry = (fields: Partial<RegistryUser>) => {
    if (!user?.email) return;
    try {
      const registryStr = localStorage.getItem('locktodo_users_registry') || '{}';
      const registry = JSON.parse(registryStr);
      const emailKey = user.email.toLowerCase();
      if (registry[emailKey]) {
        registry[emailKey] = {
          ...registry[emailKey],
          ...fields,
        };
        localStorage.setItem('locktodo_users_registry', JSON.stringify(registry));
      }
    } catch (e) {
      console.error('Failed to sync to registry', e);
    }
  };

  const addAuditLogDirectly = (userEmail: string, action: string, details: string, type: AuditEvent['type']) => {
    try {
      const registryStr = localStorage.getItem('locktodo_users_registry') || '{}';
      const registry = JSON.parse(registryStr);
      const emailKey = userEmail.toLowerCase();
      if (registry[emailKey]) {
        const currentLogs: AuditEvent[] = registry[emailKey].auditLogs || [];
        const newEvent: AuditEvent = {
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toISOString(),
          action,
          details,
          type,
        };
        const updatedLogs = [newEvent, ...currentLogs].slice(0, 100);
        registry[emailKey].auditLogs = updatedLogs;
        localStorage.setItem('locktodo_users_registry', JSON.stringify(registry));

        if (user && user.email.toLowerCase() === emailKey) {
          setAuditLogs(updatedLogs);
          localStorage.setItem('locktodo_audit_logs', JSON.stringify(updatedLogs));
        }
      }
    } catch (e) {
      console.error('Failed to write audit log', e);
    }
  };

  const addAuditLog = (action: string, details: string, type: AuditEvent['type']) => {
    if (!user?.email) return;
    addAuditLogDirectly(user.email, action, details, type);
  };

  const saveTodos = (updatedTodos: Todo[]) => {
    setTodos(updatedTodos);
    localStorage.setItem('locktodo_todos', JSON.stringify(updatedTodos));
    syncToRegistry({ todos: updatedTodos });
  };

  const login = async (email: string, passwordHash: string): Promise<boolean> => {
    try {
      const registryStr = localStorage.getItem('locktodo_users_registry') || '{}';
      const registry = JSON.parse(registryStr);
      const emailKey = email.trim().toLowerCase();

      const regUser: RegistryUser = registry[emailKey];
      if (!regUser) {
        showToast('Account not found with this email.', 'error');
        return false;
      }

      const inputHash = await hashPassword(passwordHash);
      if (inputHash !== regUser.loginPasswordHash) {
        showToast('Invalid credentials.', 'error');
        return false;
      }

      const userData = { name: regUser.name, email: regUser.email };
      setUser(userData);
      localStorage.setItem('locktodo_user', JSON.stringify(userData));

      setTodos(regUser.todos || []);
      localStorage.setItem('locktodo_todos', JSON.stringify(regUser.todos || []));

      setSecrets(regUser.secrets || []);
      localStorage.setItem('locktodo_secrets', JSON.stringify(regUser.secrets || []));

      setAuditLogs(regUser.auditLogs || []);
      localStorage.setItem('locktodo_audit_logs', JSON.stringify(regUser.auditLogs || []));

      localStorage.setItem('locktodo_salt', regUser.salt || '');
      localStorage.setItem('locktodo_vault_verification', JSON.stringify(regUser.vaultVerification || null));

      setVaultKey(null);
      setDecryptedTodos({});
      setDecryptedSecrets({});
      setIsVaultUnlocked(false);
      setFailedAttempts(0);

      addAuditLogDirectly(emailKey, 'User Logged In', 'Active session started successfully', 'security');

      showToast(`Welcome back, ${regUser.name}!`, 'success');
      return true;
    } catch (e) {
      console.error(e);
      showToast('An error occurred during login.', 'error');
      return false;
    }
  };

  const signup = async (email: string, name: string, passwordHash: string, passphrase?: string): Promise<boolean> => {
    try {
      const registryStr = localStorage.getItem('locktodo_users_registry') || '{}';
      const registry = JSON.parse(registryStr);
      const emailKey = email.trim().toLowerCase();

      if (registry[emailKey]) {
        showToast('An account with this email already exists.', 'error');
        return false;
      }

      const loginPasswordHash = await hashPassword(passwordHash);

      let saltBase64 = '';
      let verif = null;
      let initialKey: CryptoKey | null = null;

      if (passphrase) {
        const salt = generateSalt();
        saltBase64 = arrayBufferToBase64(salt.buffer);
        initialKey = await deriveKey(passphrase, salt);
        verif = await createVerificationBlock(initialKey);
      }

      const sampleTodos: Todo[] = [
        {
          id: '1',
          title: 'Review quarterly architecture designs',
          description: 'Ensure the API models align with the security requirements of Next.js 16.',
          category: 'Work',
          priority: 'High',
          due: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          encrypted: false,
          completed: false,
          createdAt: new Date().toISOString(),
          subtasks: [
            { id: '1-1', title: 'Verify buffer casting matches subtle spec', completed: true },
            { id: '1-2', title: 'Test production bundle locally', completed: false }
          ]
        },
        {
          id: '2',
          title: 'Secure API Vault Key Backup',
          description: 'Export and offline-store the primary master vault passphrase in a physical safety deposit box.',
          category: 'Secure',
          priority: 'High',
          due: new Date(Date.now() + 172800000).toISOString().split('T')[0],
          encrypted: true,
          completed: false,
          createdAt: new Date().toISOString(),
        }
      ];

      let updatedTodos = [...sampleTodos];
      const decMap: Record<string, { title: string; description: string }> = {};

      if (initialKey) {
        updatedTodos = await Promise.all(
          sampleTodos.map(async (t) => {
            if (t.encrypted) {
              const payloadObj = { title: t.title, description: t.description };
              const enc = await encryptText(JSON.stringify(payloadObj), initialKey!);
              decMap[t.id] = payloadObj;
              return {
                ...t,
                title: 'Encrypted Task',
                description: 'Decryption key required',
                encryptedPayload: enc.ciphertext,
                iv: enc.iv,
              };
            }
            return t;
          })
        );
      }

      const initialSecrets: SecretItem[] = [
        {
          id: 'sec-1',
          label: 'Fortress Backup Recovery Key',
          value: 'FORTRESS-RECOVERY-KEY-XZ99-KL12',
          createdAt: new Date().toISOString(),
        }
      ];

      let updatedSecrets = [...initialSecrets];
      const decSecrets: Record<string, string> = {};

      if (initialKey) {
        updatedSecrets = await Promise.all(
          initialSecrets.map(async (s) => {
            const enc = await encryptText(s.value, initialKey!);
            decSecrets[s.id] = s.value;
            return {
              id: s.id,
              label: s.label,
              value: '🔒 Encrypted Secret',
              encryptedPayload: enc.ciphertext,
              iv: enc.iv,
              createdAt: s.createdAt,
            };
          })
        );
      }

      const initialAuditLogs: AuditEvent[] = [
        {
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toISOString(),
          action: 'Vault Created',
          details: 'Zero-knowledge database initialized',
          type: 'security',
        }
      ];

      const newRegUser: RegistryUser = {
        name,
        email: email.trim(),
        loginPasswordHash,
        salt: saltBase64,
        vaultVerification: verif,
        todos: updatedTodos,
        secrets: updatedSecrets,
        auditLogs: initialAuditLogs,
      };

      registry[emailKey] = newRegUser;
      localStorage.setItem('locktodo_users_registry', JSON.stringify(registry));

      const userData = { name, email: email.trim() };
      setUser(userData);
      localStorage.setItem('locktodo_user', JSON.stringify(userData));

      setTodos(updatedTodos);
      localStorage.setItem('locktodo_todos', JSON.stringify(updatedTodos));

      setSecrets(updatedSecrets);
      localStorage.setItem('locktodo_secrets', JSON.stringify(updatedSecrets));

      setAuditLogs(initialAuditLogs);
      localStorage.setItem('locktodo_audit_logs', JSON.stringify(initialAuditLogs));

      localStorage.setItem('locktodo_salt', saltBase64);
      localStorage.setItem('locktodo_vault_verification', JSON.stringify(verif));

      if (initialKey) {
        setVaultKey(initialKey);
        setDecryptedTodos(decMap);
        setDecryptedSecrets(decSecrets);
        setIsVaultUnlocked(true);
      } else {
        setVaultKey(null);
        setDecryptedTodos({});
        setDecryptedSecrets({});
        setIsVaultUnlocked(false);
      }

      setFailedAttempts(0);
      showToast(`Account created and secure vault initialized, ${name}!`, 'success');
      return true;
    } catch (e) {
      console.error(e);
      showToast('Failed to create account.', 'error');
      return false;
    }
  };

  const logout = () => {
    if (user?.email) {
      addAuditLogDirectly(user.email.toLowerCase(), 'User Logged Out', 'Active session terminated', 'info');
    }

    setUser(null);
    setTodos([]);
    setSecrets([]);
    setAuditLogs([]);
    setVaultKey(null);
    setDecryptedTodos({});
    setDecryptedSecrets({});
    setIsVaultUnlocked(false);
    setFailedAttempts(0);

    localStorage.removeItem('locktodo_user');
    localStorage.removeItem('locktodo_todos');
    localStorage.removeItem('locktodo_secrets');
    localStorage.removeItem('locktodo_audit_logs');
    localStorage.removeItem('locktodo_salt');
    localStorage.removeItem('locktodo_vault_verification');

    showToast('Logged out securely.', 'info');
  };

  const addSecret = async (label: string, value: string): Promise<boolean> => {
    if (!vaultKey) {
      showToast('Vault key required to add secret.', 'error');
      return false;
    }
    try {
      const enc = await encryptText(value, vaultKey);
      const newSecret: SecretItem = {
        id: 'sec-' + Math.random().toString(36).substring(2, 9),
        label,
        value: '🔒 Encrypted Secret',
        encryptedPayload: enc.ciphertext,
        iv: enc.iv,
        createdAt: new Date().toISOString(),
      };

      const updatedSecrets = [newSecret, ...secrets];
      setSecrets(updatedSecrets);
      localStorage.setItem('locktodo_secrets', JSON.stringify(updatedSecrets));

      setDecryptedSecrets((prev) => ({
        ...prev,
        [newSecret.id]: value,
      }));

      syncToRegistry({ secrets: updatedSecrets });
      addAuditLog('Secret Added', `Encrypted secret "${label}" created`, 'info');
      showToast(`Secret "${label}" saved securely.`, 'success');
      return true;
    } catch (e) {
      console.error(e);
      showToast('Failed to save secret.', 'error');
      return false;
    }
  };

  const deleteSecret = (id: string) => {
    const targetSecret = secrets.find(s => s.id === id);
    const updatedSecrets = secrets.filter(s => s.id !== id);
    setSecrets(updatedSecrets);
    localStorage.setItem('locktodo_secrets', JSON.stringify(updatedSecrets));

    setDecryptedSecrets((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });

    syncToRegistry({ secrets: updatedSecrets });
    if (targetSecret) {
      addAuditLog('Secret Deleted', `Secret "${targetSecret.label}" removed`, 'warning');
    }
    showToast('Secret deleted.', 'info');
  };

  const addTodo = async (todo: Omit<Todo, 'id' | 'createdAt' | 'completed'>) => {
    let encryptedPayload: string | undefined;
    let iv: string | undefined;
    let titleToStore = todo.title;
    let descToStore = todo.description;

    if (todo.encrypted) {
      if (!vaultKey) {
        showToast('Vault must be unlocked to add encrypted tasks.', 'error');
        return;
      }
      try {
        const payloadObj = { title: todo.title, description: todo.description };
        const enc = await encryptText(JSON.stringify(payloadObj), vaultKey);
        encryptedPayload = enc.ciphertext;
        iv = enc.iv;
        titleToStore = 'Encrypted Task';
        descToStore = 'Decryption key required';
      } catch (e) {
        showToast('Failed to encrypt task.', 'error');
        return;
      }
    }

    const newTodo: Todo = {
      ...todo,
      title: titleToStore,
      description: descToStore,
      encryptedPayload,
      iv,
      id: Math.random().toString(36).substring(2, 9),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    const updated = [newTodo, ...todos];
    saveTodos(updated);

    // If it was encrypted, save plaintext in memory mapping
    if (todo.encrypted) {
      setDecryptedTodos((prev) => ({
        ...prev,
        [newTodo.id]: { title: todo.title, description: todo.description },
      }));
    }

    showToast(
      todo.encrypted 
        ? 'Encrypted task added to Secure Vault!' 
        : 'Task added successfully.', 
      todo.encrypted ? 'warning' : 'success'
    );
  };

  const toggleTodo = (id: string) => {
    const updated = todos.map((t) => 
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    saveTodos(updated);
    const todo = todos.find((t) => t.id === id);
    if (todo) {
      showToast(
        !todo.completed ? 'Task marked as completed!' : 'Task marked as active.',
        'info'
      );
    }
  };

  const deleteTodo = (id: string) => {
    const updated = todos.filter((t) => t.id !== id);
    saveTodos(updated);
    if (decryptedTodos[id]) {
      setDecryptedTodos((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
    showToast('Task removed.', 'info');
  };

  const updateTodo = async (id: string, updatedFields: Partial<Todo>) => {
    let encryptedPayload: string | undefined;
    let iv: string | undefined;
    let titleToStore = updatedFields.title;
    let descToStore = updatedFields.description;

    const originalTodo = todos.find((t) => t.id === id);
    if (!originalTodo) return;

    const isEncrypted = updatedFields.encrypted !== undefined ? updatedFields.encrypted : originalTodo.encrypted;

    if (isEncrypted) {
      if (!vaultKey) {
        showToast('Vault must be unlocked to edit encrypted tasks.', 'error');
        return;
      }
      
      const newTitle = updatedFields.title !== undefined ? updatedFields.title : (decryptedTodos[id]?.title || originalTodo.title);
      const newDesc = updatedFields.description !== undefined ? updatedFields.description : (decryptedTodos[id]?.description || originalTodo.description);

      try {
        const payloadObj = { title: newTitle, description: newDesc };
        const enc = await encryptText(JSON.stringify(payloadObj), vaultKey);
        encryptedPayload = enc.ciphertext;
        iv = enc.iv;
        titleToStore = 'Encrypted Task';
        descToStore = 'Decryption key required';

        // Update plaintext in memory map
        setDecryptedTodos((prev) => ({
          ...prev,
          [id]: { title: newTitle, description: newDesc },
        }));
      } catch (e) {
        showToast('Failed to encrypt updated task.', 'error');
        return;
      }
    } else {
      // If it was encrypted, but now we are removing encryption
      if (originalTodo.encrypted) {
        setDecryptedTodos((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    }

    const updated = todos.map((t) => {
      if (t.id === id) {
        const result: Todo = {
          ...t,
          ...updatedFields,
        };
        if (isEncrypted) {
          result.title = titleToStore ?? t.title;
          result.description = descToStore ?? t.description;
          result.encryptedPayload = encryptedPayload;
          result.iv = iv;
        } else {
          result.encryptedPayload = undefined;
          result.iv = undefined;
        }
        return result;
      }
      return t;
    });

    saveTodos(updated);
    showToast('Task updated.', 'success');
  };

  const unlockVault = async (passkey: string): Promise<boolean> => {
    try {
      const saltBase64 = localStorage.getItem('locktodo_salt');
      const verificationStr = localStorage.getItem('locktodo_vault_verification');
      let key: CryptoKey;

      if (!saltBase64 || !verificationStr) {
        // Vault not initialized yet (first run)
        const salt = generateSalt();
        const newSaltBase64 = arrayBufferToBase64(salt.buffer);
        localStorage.setItem('locktodo_salt', newSaltBase64);

        key = await deriveKey(passkey, salt);
        const verif = await createVerificationBlock(key);
        localStorage.setItem('locktodo_vault_verification', JSON.stringify(verif));

        // Sync to registry
        syncToRegistry({ salt: newSaltBase64, vaultVerification: verif });

        // Since it's first run, encrypt any existing cleartext secure todos
        const updatedTodos = await Promise.all(
          todos.map(async (t) => {
            if (t.encrypted && !t.iv) {
              const payloadObj = { title: t.title, description: t.description };
              const enc = await encryptText(JSON.stringify(payloadObj), key);
              return {
                ...t,
                title: 'Encrypted Task',
                description: 'Decryption key required',
                encryptedPayload: enc.ciphertext,
                iv: enc.iv,
              };
            }
            return t;
          })
        );
        
        // Populate the decrypted map for the current session
        const decMap: Record<string, { title: string; description: string }> = {};
        todos.forEach((t) => {
          if (t.encrypted) {
            decMap[t.id] = { title: t.title, description: t.description };
          }
        });

        // Decrypt secrets
        const decSecrets: Record<string, string> = {};
        const updatedSecrets = await Promise.all(
          secrets.map(async (s) => {
            if (s.encryptedPayload && s.iv) {
              try {
                const decryptedVal = await decryptText(s.encryptedPayload, s.iv, key);
                decSecrets[s.id] = decryptedVal;
              } catch (e) {
                console.error(`Failed to decrypt secret ${s.id}`, e);
              }
            }
            return s;
          })
        );

        setDecryptedTodos(decMap);
        setDecryptedSecrets(decSecrets);
        setTodos(updatedTodos);
        localStorage.setItem('locktodo_todos', JSON.stringify(updatedTodos));
        setVaultKey(key);
        setIsVaultUnlocked(true);
        addAuditLog('Vault Initialized', 'Secure database initialized and unlocked', 'security');
        showToast('Vault initialized and unlocked successfully.', 'success');
        return true;
      }

      // Vault is already initialized. Let's verify password.
      const saltBuffer = base64ToArrayBuffer(saltBase64);
      key = await deriveKey(passkey, new Uint8Array(saltBuffer));
      const verif = JSON.parse(verificationStr);
      const isCorrect = await verifyKey(verif.ciphertext, verif.iv, key);

      if (!isCorrect) {
        handleFailedAttempt();
        return false;
      }

      // Decrypt all encrypted todos
      const decMap: Record<string, { title: string; description: string }> = {};
      let decryptionFailed = false;

      const updatedTodos = await Promise.all(
        todos.map(async (t) => {
          if (t.encrypted) {
            if (t.encryptedPayload && t.iv) {
              try {
                const decryptedStr = await decryptText(t.encryptedPayload, t.iv, key);
                const { title, description } = JSON.parse(decryptedStr);
                decMap[t.id] = { title, description };
              } catch (e) {
                console.error(`Failed to decrypt todo ${t.id}`, e);
                decryptionFailed = true;
              }
            } else if (!t.iv) {
              try {
                const payloadObj = { title: t.title, description: t.description };
                const enc = await encryptText(JSON.stringify(payloadObj), key);
                decMap[t.id] = payloadObj;
                return {
                  ...t,
                  title: 'Encrypted Task',
                  description: 'Decryption key required',
                  encryptedPayload: enc.ciphertext,
                  iv: enc.iv,
                };
              } catch (e) {
                console.error('Failed to encrypt legacy todo', e);
              }
            }
          }
          return t;
        })
      );

      // Decrypt secrets
      const decSecrets: Record<string, string> = {};
      let secretsFailed = false;
      const updatedSecrets = await Promise.all(
        secrets.map(async (s) => {
          if (s.encryptedPayload && s.iv) {
            try {
              const decryptedVal = await decryptText(s.encryptedPayload, s.iv, key);
              decSecrets[s.id] = decryptedVal;
            } catch (e) {
              console.error(`Failed to decrypt secret ${s.id}`, e);
              secretsFailed = true;
            }
          }
          return s;
        })
      );

      if (decryptionFailed || secretsFailed) {
        showToast('Warning: Some secure items could not be decrypted.', 'warning');
      }

      setTodos(updatedTodos);
      localStorage.setItem('locktodo_todos', JSON.stringify(updatedTodos));
      setDecryptedTodos(decMap);
      setDecryptedSecrets(decSecrets);
      setVaultKey(key);
      setFailedAttempts(0);
      setIsVaultUnlocked(true);
      addAuditLog('Vault Unlocked', 'Decrypted secure tasks and credentials locker', 'security');
      showToast('Secure Vault Unlocked successfully.', 'success');
      return true;
    } catch (err) {
      console.error(err);
      showToast('An error occurred while unlocking the vault.', 'error');
      return false;
    }
  };

  const handleFailedAttempt = () => {
    setFailedAttempts((prev) => {
      const next = prev + 1;
      if (user?.email) {
        addAuditLogDirectly(user.email.toLowerCase(), 'Vault Unlock Failed', `Failed passphrase attempt ${next}/5`, 'warning');
      }
      if (next >= 5) {
        wipeAllData();
        return 0;
      } else {
        showToast(`Warning: Incorrect passphrase. ${5 - next} attempts remaining before self-destruct.`, 'warning');
        return next;
      }
    });
  };

  const changePassphrase = async (currentPass: string, newPass: string): Promise<boolean> => {
    try {
      const saltBase64 = localStorage.getItem('locktodo_salt');
      const verificationStr = localStorage.getItem('locktodo_vault_verification');
      if (!saltBase64 || !verificationStr || !vaultKey) {
        showToast('Vault is not unlocked or initialized.', 'error');
        return false;
      }

      // Verify current passphrase
      const saltBuffer = base64ToArrayBuffer(saltBase64);
      const currentDerivedKey = await deriveKey(currentPass, new Uint8Array(saltBuffer));
      const verif = JSON.parse(verificationStr);
      const isCorrect = await verifyKey(verif.ciphertext, verif.iv, currentDerivedKey);

      if (!isCorrect) {
        handleFailedAttempt();
        return false;
      }

      const newSalt = generateSalt();
      const newSaltBase64 = arrayBufferToBase64(newSalt.buffer);
      const newKey = await deriveKey(newPass, newSalt);
      const newVerif = await createVerificationBlock(newKey);

      // Re-encrypt all secure todos
      const updatedTodos = await Promise.all(
        todos.map(async (t) => {
          if (t.encrypted) {
            const dec = decryptedTodos[t.id] || { title: t.title, description: t.description };
            const payloadObj = { title: dec.title, description: dec.description };
            const enc = await encryptText(JSON.stringify(payloadObj), newKey);
            return {
              ...t,
              title: 'Encrypted Task',
              description: 'Decryption key required',
              encryptedPayload: enc.ciphertext,
              iv: enc.iv,
            };
          }
          return t;
        })
      );

      // Re-encrypt all secrets
      const updatedSecrets = await Promise.all(
        secrets.map(async (s) => {
          if (s.encryptedPayload && s.iv) {
            const decVal = decryptedSecrets[s.id] || s.value;
            const enc = await encryptText(decVal, newKey);
            return {
              ...s,
              value: '🔒 Encrypted Secret',
              encryptedPayload: enc.ciphertext,
              iv: enc.iv,
            };
          }
          return s;
        })
      );

      localStorage.setItem('locktodo_salt', newSaltBase64);
      localStorage.setItem('locktodo_vault_verification', JSON.stringify(newVerif));
      
      setTodos(updatedTodos);
      localStorage.setItem('locktodo_todos', JSON.stringify(updatedTodos));
      
      setSecrets(updatedSecrets);
      localStorage.setItem('locktodo_secrets', JSON.stringify(updatedSecrets));

      setVaultKey(newKey);
      setFailedAttempts(0);

      syncToRegistry({
        salt: newSaltBase64,
        vaultVerification: newVerif,
        todos: updatedTodos,
        secrets: updatedSecrets,
      });

      addAuditLog('Passphrase Changed', 'Vault database re-keyed with new passphrase', 'security');
      showToast('Vault passphrase changed successfully.', 'success');
      return true;
    } catch (e) {
      console.error(e);
      showToast('Failed to change passphrase.', 'error');
      return false;
    }
  };

  const exportBackup = () => {
    try {
      const salt = localStorage.getItem('locktodo_salt') || '';
      const verification = localStorage.getItem('locktodo_vault_verification') || '';
      const userStr = localStorage.getItem('locktodo_user') || '';

      const backupObj = {
        app: 'FortressTodo',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        user: userStr ? JSON.parse(userStr) : null,
        salt,
        verification: verification ? JSON.parse(verification) : null,
        todos,
        secrets,
      };

      const dataStr = JSON.stringify(backupObj, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
      const exportFileDefaultName = `fortresstodo-backup-${new Date().toISOString().split('T')[0]}.json`;

      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();

      addAuditLog('Backup Exported', 'Vault JSON backup packet exported', 'info');
      showToast('Vault backup exported successfully.', 'success');
    } catch (e) {
      console.error(e);
      showToast('Failed to export backup.', 'error');
    }
  };

  const importBackup = async (backupJson: string): Promise<boolean> => {
    try {
      const backup = JSON.parse(backupJson);
      if (backup.app !== 'FortressTodo' || !backup.salt || !backup.verification || !Array.isArray(backup.todos)) {
        showToast('Invalid backup file format.', 'error');
        return false;
      }

      localStorage.setItem('locktodo_salt', backup.salt);
      localStorage.setItem('locktodo_vault_verification', JSON.stringify(backup.verification));
      if (backup.user) {
        setUser(backup.user);
        localStorage.setItem('locktodo_user', JSON.stringify(backup.user));
      }

      setTodos(backup.todos);
      localStorage.setItem('locktodo_todos', JSON.stringify(backup.todos));

      const importedSecrets = backup.secrets || [];
      setSecrets(importedSecrets);
      localStorage.setItem('locktodo_secrets', JSON.stringify(importedSecrets));

      // Sync imported backup into user registry
      if (backup.user?.email) {
        syncToRegistry({
          salt: backup.salt,
          vaultVerification: backup.verification,
          todos: backup.todos,
          secrets: importedSecrets,
        });
      }

      // Lock vault since credentials have changed
      setVaultKey(null);
      setDecryptedTodos({});
      setDecryptedSecrets({});
      setIsVaultUnlocked(false);
      setFailedAttempts(0);

      addAuditLog('Backup Imported', 'Vault data restored from backup file', 'info');
      showToast('Backup imported. Please unlock your vault with its passphrase.', 'warning');
      return true;
    } catch (e) {
      console.error(e);
      showToast('Failed to import backup.', 'error');
      return false;
    }
  };

  const wipeAllData = () => {
    if (user?.email) {
      try {
        const registryStr = localStorage.getItem('locktodo_users_registry') || '{}';
        const registry = JSON.parse(registryStr);
        const emailKey = user.email.toLowerCase();
        if (registry[emailKey]) {
          delete registry[emailKey];
          localStorage.setItem('locktodo_users_registry', JSON.stringify(registry));
        }
      } catch (e) {
        console.error('Failed to wipe from registry', e);
      }
    }

    localStorage.removeItem('locktodo_todos');
    localStorage.removeItem('locktodo_secrets');
    localStorage.removeItem('locktodo_audit_logs');
    localStorage.removeItem('locktodo_salt');
    localStorage.removeItem('locktodo_vault_verification');
    localStorage.removeItem('locktodo_user');
    localStorage.removeItem('locktodo_theme');

    setUser(null);
    setTodos([]);
    setSecrets([]);
    setAuditLogs([]);
    setIsVaultUnlocked(false);
    setDecryptedTodos({});
    setDecryptedSecrets({});
    setVaultKey(null);
    setFailedAttempts(0);

    showToast('Vault wiped completely. Self-destruct completed.', 'error');
  };

  const lockVault = () => {
    setVaultKey(null);
    setDecryptedTodos({});
    setDecryptedSecrets({});
    setIsVaultUnlocked(false);
    addAuditLog('Vault Locked', 'Key wiped from memory; cabinet locked', 'security');
    showToast('Secure Vault Locked.', 'warning');
  };

  const showToast = (message: string, type: Toast['type']) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <AppContext.Provider
      value={{
        user,
        todos,
        secrets,
        decryptedSecrets,
        auditLogs,
        isVaultUnlocked,
        decryptedTodos,
        toasts,
        isLoading,
        theme,
        login,
        signup,
        logout,
        addTodo,
        toggleTodo,
        deleteTodo,
        updateTodo,
        addSecret,
        deleteSecret,
        addAuditLog,
        unlockVault,
        lockVault,
        showToast,
        removeToast,
        toggleTheme,
        changePassphrase,
        exportBackup,
        importBackup,
        wipeAllData,
        failedAttempts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

