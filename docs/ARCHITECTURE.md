# Architecture Overview

```mermaid
flowchart LR
  Browser["React + Vite SPA\n(React Router + TanStack Query)"]
  VercelCDN["Vercel Static Hosting\n(frontend/dist)"]
  VercelFn["Vercel Serverless Function\n(api/index.ts -> Express /api/v1)"]
  SupaAuth["Supabase Auth\n(JWT + Email/Password)"]
  SupaDB["Supabase Postgres + pgvector\n(RLS enabled)"]
  Gemini["Google Gemini AI\n(2.5-flash + embedding-001)"]
  GTTS["Google Translate TTS"]

  Browser -->|Static Assets| VercelCDN
  Browser -->|Auth Sign-In / Sign-Up| SupaAuth
  Browser -->|Bearer JWT + REST /api/v1/*| VercelFn
  VercelFn -->|Verify JWT + User-Scoped RLS| SupaDB
  VercelFn -->|Service Role: tender_chunks & Admin| SupaDB
  VercelFn -->|PDF Extract, Chat, Summary, Translate| Gemini
  VercelFn -->|GET /api/v1/tts| GTTS
```

## Backend Layering

`routes` → `controllers` → `services` → `repositories`

- **Routes (`backend/src/routes/`)**: Attach auth, role guards, rate limiters, and Zod validation middleware.
- **Controllers (`backend/src/controllers/`)**: Parse validated inputs and return HTTP responses.
- **Services (`backend/src/services/`)**: Business logic, AI prompts, RAG orchestration, and domain transformations.
- **Repositories (`backend/src/repositories/`)**: Exclusive database access layer using per-request user-scoped Supabase clients (enforcing RLS) or service-role client for `tender_chunks` / verified `admin` operations.
