# Dropzy ⚡

Dropzy is a high-speed, zero-knowledge encrypted temporary file transfer and developer utility suite. Drop it, Share it, Done!

---

## 📁 Project Architecture: Client & Server Separation

Dropzy is strictly separated into two independent modules:

```text
Dropzy/
├── client/                     # Frontend Next.js Client Application
│   ├── src/
│   │   ├── app/                # Pages (Home, Share Page, Styles)
│   │   ├── components/         # UI Tool Cards (FileSharing, Shortener, QR Studio, etc.)
│   │   └── lib/                # Client-safe type definitions
│   ├── public/                 # Static assets & icons
│   ├── next.config.ts          # API reverse proxy rewrites to Backend Server
│   ├── package.json            # Client dependencies
│   └── .env.local              # Client environment (NEXT_PUBLIC_SERVER_URL)
│
├── server/                     # Dedicated Backend API & Storage Server
│   ├── src/
│   │   ├── config/             # Environment, encryption, and Supabase config
│   │   ├── db/                 # Supabase Database client & repositories
│   │   ├── storage/            # AES-256-GCM encryption & Supabase Storage Provider
│   │   ├── services/           # Transfer & URL business services
│   │   ├── routes/             # Express API routes (/api/transfer, /api/shorten, /s)
│   │   └── index.ts            # Server entrypoint with 60s automated purge routine
│   ├── schema.sql              # Supabase PostgreSQL schema migration
│   ├── package.json            # Backend dependencies (Express, Multer, Supabase, JSZip)
│   └── .env                    # Server secrets & Supabase service role credentials
│
└── package.json                # Root monorepo script coordinator (Concurrently)
```

---

## 🚀 Getting Started

### 1. Install All Dependencies
Run from the root directory:
```bash
npm run install:all
```
*(Or install inside `client/` and `server/` individually with `npm install`)*

### 2. Run Both Frontend and Backend Concurrently
From the root directory:
```bash
npm run dev
```
- **Frontend Client**: [http://localhost:3000](http://localhost:3000)
- **Backend API Server**: [http://localhost:5000](http://localhost:5000)

### Individual Dev Commands
- Run Frontend Only: `npm run dev:client` (or `cd client && npm run dev`)
- Run Backend Only: `npm run dev:server` (or `cd server && npm run dev`)
- Build Everything: `npm run build`

---

## 🗄️ Supabase Database for Temporary Storage

Dropzy stores ephemeral transfer metadata in a **Supabase PostgreSQL database** and encrypted file payloads in a **Supabase Cloud Storage Bucket**.

### Step 1: Database Migration
Open your [Supabase SQL Editor](https://supabase.com/dashboard/project/_/sql) and run the contents of [`server/schema.sql`](file:///a:/Project/Dropzy/server/schema.sql):
- Creates the `public.transfers` table with primary key `code`, TTL index on `expires_at`, and file JSONB metadata.
- Creates the `public.shortened_urls` table for URL shortening.
- Configures Row Level Security (RLS) policies.

### Step 2: Storage Bucket
In your Supabase Dashboard:
1. Navigate to **Storage** -> Click **New Bucket**.
2. Name it `dropzy-vault`.
3. Set bucket to private (the backend server uses the `service_role` key to upload and stream decrypted files).

### Step 3: Configure Environment Variables
In `server/.env` (and root `.env`):
```env
PORT=5000
CLIENT_URL=http://localhost:3000
ENCRYPTION_SECRET=your-32-char-random-secret-key-here

# Supabase Credentials
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-secret-key
SUPABASE_STORAGE_BUCKET=dropzy-vault
```

> **Resilient Local Fallback:** If Supabase credentials are not yet configured or offline, the server automatically operates in local encrypted disk fallback mode without crashing.

---

## 🔒 Security & Temporary Retention Policy
1. **AES-256-GCM Encryption**: Files are encrypted with zero-knowledge keys before leaving memory.
2. **Delete-on-Receive**: As soon as the recipient downloads the transfer (or download limit is reached), both the database record and storage files are immediately wiped.
3. **Automated Background Purge**: Every 60 seconds, the server runs an automated cleanup routine that purges expired transfers (`expires_at < NOW()`) from the Supabase Database and Storage Bucket.
