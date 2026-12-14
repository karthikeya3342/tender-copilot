# Tender Copilot

AI-powered government tender intelligence platform for Indian MSMEs — built as a monorepo with **React + Vite** (`frontend/`), **Node.js + Express** (`backend/` hosted as a Vercel Function under `/api`), **shared TypeScript types & Zod schemas** (`shared/`), and **Supabase** (Postgres + pgvector + Auth).

---

## Monorepo Structure

```text
/
├── frontend/          # React 19 + Vite + React Router + TanStack Query + Tailwind v4
├── backend/           # Node.js + Express + TypeScript (routes -> controllers -> services -> repositories)
├── api/               # Vercel Serverless Function entrypoint (re-exports backend/dist/app.js)
├── shared/            # Shared TypeScript types, Zod schemas, domain matching utility
├── supabase/          # SQL schema & pgvector migrations
├── e2e/               # Playwright end-to-end tests
└── docs/              # Migration plan, architecture diagram, API docs
```

---

## Local Setup

### Prerequisites
- Node.js 20+ (22.x recommended)
- npm 10+
- An existing Supabase project with `supabase/schema.sql` and `supabase/migrations/20261202_rag_tender_chunks.sql` applied

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` in the repo root (and/or `frontend/.env.local` for Vite):

| Variable | Scope | Secret | Description |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Frontend | No | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Frontend | No | Supabase public anon key |
| `VITE_API_BASE_URL` | Frontend | No | API base path (`/api/v1`) |
| `VITE_ADMIN_EMAIL` | Frontend | No | Optional admin email UI hint |
| `SUPABASE_URL` | Backend | No | Supabase project URL |
| `SUPABASE_ANON_KEY` | Backend | No | Supabase anon key (used for JWT verification & RLS client) |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend | **Yes** | Supabase service-role key (RAG `tender_chunks` & verified admin ops only) |
| `GOOGLE_AI_API_KEY` | Backend | **Yes** | Google Gemini API key (`gemini-2.5-flash` & `gemini-embedding-001`) |
| `ADMIN_EMAIL` | Backend | No | Admin email address |
| `CORS_ORIGIN` | Backend | No | Comma-separated allowed origins |
| `NODE_ENV` | Backend | No | `development` / `production` |
| `PORT` | Backend | No | Local backend port (default `4000`) |

### 3. Run Locally
```bash
npm run build --workspace=shared
npm run dev
```
- Frontend runs at `http://localhost:5173` (proxies `/api/*` to `http://localhost:4000`).
- Backend runs at `http://localhost:4000`.

### 4. Verify
```bash
npm run lint
npm run type-check
npm test
npm run build
```

---

## Deployment (Vercel)

`vercel.json` builds `shared`, `backend`, and `frontend`, serves `frontend/dist`, and routes `/api/*` to `api/index.ts` while rewriting non-API routes to `/index.html`.

```bash
# Deploy Preview
vercel deploy

# Deploy Production (only after approval)
vercel deploy --prod
```

---

## Rollback Plan

If a critical flow fails after production go-live:
1. List recent production deployments:
   ```bash
   vercel ls --prod
   ```
2. Promote the last known-good Next.js deployment (`https://tender-copilot-crvv0yfvp-karthikeyamaddi3342-2227s-projects.vercel.app`):
   ```bash
   vercel promote https://tender-copilot-crvv0yfvp-karthikeyamaddi3342-2227s-projects.vercel.app
   ```
3. Verify `https://tender-copilot.askd.in` returns HTTP 200 and serves the Next.js app.
