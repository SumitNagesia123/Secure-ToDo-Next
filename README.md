# 🔒 FortressTodo: Zero-Knowledge Secure Tasker & Secrets Vault

FortressTodo is a decentralized, zero-knowledge multi-user security vault and productivity workspace. Built for developers, security engineers, and privacy-focused users, it allows you to manage tasks, coordinate subtask checklists, and store highly sensitive credentials (like API keys, database tokens, and SSH passwords) under a strict client-side encryption guarantee.

---

## 🛡️ The Zero-Knowledge Guarantee

**No one except you can ever read your tasks, checklists, or secrets.**

FortressTodo is architected around absolute client-side cryptography. The system enforces the following guarantees:
* **Volatile Cryptographic Keys**: Your Master Vault Passphrase is never saved to disk, cookies, or `localStorage`. It is used in real-time to derive an in-memory `CryptoKey` using PBKDF2. Once you close the tab, lock the vault, or log out, this key is completely wiped from RAM.
* **Storage Encryption**: All secure tasks and secret items are encrypted with **256-bit AES-GCM** before being written to local storage. Only ciphertext (encrypted gibberish) exists on disk.
* **Total User Isolation**: Local user accounts are isolated under registries namespaced by the SHA-256 hash of their email address. User A cannot decrypt or access User B's ciphertext database.
* **Self-Destruct Defense**: The vault enforces a maximum of 5 consecutive failed decryption attempts. Upon the 5th failed attempt, the local user registry record and all encrypted data are permanently wiped from the browser (Self-Destruct).

---

## 🛠️ Key Features

### 1. 📂 Isolated Tasks & Nested Subtask Checklists
* Create and organize tasks by category (Work, Personal, Finance, Secure) and priority.
* Add nested, interactive subtask checklists within any task.
* Dynamic, real-time completion indicator and progress bar displaying progress percentages.

### 2. 🔑 Encrypted Secrets Cabinet
* Store sensitive system keys, client secrets, API tokens, and certificate keys.
* Direct encrypt-on-save functionality using your Derived Master Key.
* Interactive clipboard copy utility and show/hide mask toggles.
* Instantly locks and conceals cabinet keys when the vault is locked.

### 3. ⏱️ Timeline-Based Security Audit Log
* Continuous chronological tracking of all security-sensitive operations.
* Events logged include: `Account Created`, `User Logged In`, `Vault Unlocked`, `Secret Added`, `Passphrase Changed`, and `Self-Destruct Triggered`.
* Interactive search and classification filters (`Info`, `Warning`, `Security`).

### 4. 🗄️ Secure Backup Export & Restore
* Export your entire registry—including secure encrypted items, plain tasks, settings, and salts—into an offline, password-protected JSON packet.
* Import backup files on any device to restore your workspace.

---

## 💻 Tech Stack & Security APIs

* **Core Framework**: [Next.js 16 (App Router)](https://nextjs.org/) & [React 19](https://react.dev/)
* **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict Typings)
* **Styling**: [TailwindCSS 4](https://tailwindcss.com/)
* **Cryptography APIs**: Web Cryptography API (`window.crypto.subtle`)
  * **Key Derivation**: PBKDF2 (100,000 iterations of SHA-256 with user-specific 16-byte random salts).
  * **Encryption Protocol**: AES-GCM (256-bit authenticated encryption).
  * **Identity Verification**: SHA-256 message hashing.

---

## 🚀 Getting Started

### Prerequisites
* [Node.js](https://nodejs.org/) (v18.x or newer)
* npm, yarn, or pnpm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/secure-todo-next.git
   cd secure-todo-next
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the local development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. Build for production compilation check:
   ```bash
   npm run build
   ```

---

## 📂 Codebase Architecture

```
app/
├── components/
│   ├── AuditLogPanel.tsx       # Timeline security audit renderer
│   ├── Navbar.tsx              # Navigation bar & Lock status toggle
│   ├── SecretsCabinet.tsx      # Secure credentials locker grid
│   ├── TodoItem.tsx            # Checklist and subtasks controller
│   └── TodoStats.tsx           # Category distribution widget
├── context/
│   └── AppContext.tsx          # Centralized React Context state provider
├── utils/
│   └── crypto.ts               # Web Cryptography PBKDF2 / AES-GCM engines
├── dashboard/
│   └── page.tsx                # Main dashboard tabbed routing view
└── layout.tsx                  # Global theme wrapper and html entry
```

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
