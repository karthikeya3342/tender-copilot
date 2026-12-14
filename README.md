# TenderCopilot

> LinkedIn for government tenders — built for Indian MSMEs.

The central government reserves **25% of all public tenders exclusively for MSMEs**. Most small businesses never claim that share because the process is buried in paperwork, legal jargon, and portals that assume you already know what you're doing.

TenderCopilot fixes that. It reads the tender so you don't have to, tells you if you qualify, answers your questions in Kannada or English, and generates a print-ready bid document — all in under 15 minutes.

**Live:** https://tender-copilot.askd.in

---

## The Problem

Government procurement portals like GeM and CPPP do not offer any public API or integration layer. There is no way to programmatically pull tender data from them. So for this version, admins upload tender PDFs directly, the AI extracts all structured information, and it gets stored in our own database. The architecture is built so that once these portals open up an API, the manual upload step can be replaced with an automated sync without touching the rest of the system.

---

## Features

### For MSMEs
- **Profile-based matching** — Enter your domain, turnover, years in business, and certifications. Dashboard shows only tenders you can actually apply for.
- **Bring Your Own Tender** — Drop any external tender PDF; AI extracts all details, indexes it for RAG chat, and opens instant analysis.
- **Detailed AI Analysis** — Every tender gets broken down into Overview, Scope of Work, Financial Details, Eligibility Assessment, and Bidding Tips.
- **Eligibility Checklist** — Instant pass/fail for turnover, experience, EMD, domain match, and certifications. Startup exemptions flagged automatically.
- **Fuzzy Domain Matching** — "Civil & Construction" correctly matches "Civil Engineering" tenders. No missed opportunities due to label differences.
- **Grounded RAG AI Chat Assistant** — Ask anything about a specific tender ("What is the EMD amount?", "Am I eligible as a startup?", "What documents do I need?"). Uses hybrid vector (`pgvector`) + lexical (`MiniSearch` BM25 + RRF) retrieval grounded in the uploaded tender PDF.
- **Pre-Flight Compliance Check** — Upload your draft bid package (PDF/image). Local NLP (`pdf-parse` + `MiniSearch`) checks it against the mandatory document list first, with Gemini Vision fallback for scanned documents.
- **Bid Document Generator** — Fill in your quote, approach, and past projects. Generates a structured government bid PDF in the two-envelope format with declarations, performance security, integrity pact, and document checklist.
- **Bid Profile Persistence** — Signatory details, bank info, and past projects saved to your account.
- **Bookmarks** — Save tenders to revisit later.
- **Language Toggle** — Full Kannada/English switch. AI replies, analysis, and UI labels switch seamlessly.
- **Text-to-Speech** — Listen to tender summaries and AI chat replies in English (Web Speech API) and Kannada (`/api/v1/tts` proxy).
- **Voice Input** — Speak your question in the chat instead of typing (Web Speech API `SpeechRecognition`).

### For Admins
- **Smart Upload Pipeline** — Drop a tender PDF. AI extracts title, NIT number, issuer, deadlines, EMD, eligibility requirements, and summary. Review the auto-filled form, then publish to Supabase in one click.
- **Batch Upload** — Upload multiple PDFs at once. AI analyzes and publishes each one sequentially with startup exemption forced OFF.
- **Published Tenders Table & Stats** — View active tenders, registered MSMEs, and recent tenders at a glance.

### Profile Settings
- Edit company name, domain, turnover, years, employee count, phone
- Add/remove certifications (common presets + custom)
- GST, PAN, Udyam registration numbers
- State, city, pincode

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, TypeScript, React Router, TanStack Query |
| Backend | Node.js, Express, TypeScript (layered REST API under `/api/v1`) |
| Shared | `@tender-copilot/shared` (TypeScript types, Zod schemas, `domainsMatch`) |
| Hosting | Vercel (static `frontend/dist` + Vercel Serverless Function `/api`) |
| Database + Auth | Supabase (PostgreSQL + `pgvector` + Auth + RLS) |
| AI Models | Google Gemini (`gemini-2.5-flash` + `gemini-embedding-001`) |
| PDF & Search | `pdf-parse`, `@llamaindex/liteparse` (when native binary available), `MiniSearch` (BM25 + RRF) |
| Translation | MyMemory API + Gemini translation |
| TTS (English / Kannada) | Web Speech API / `/api/v1/tts` proxy to Google Translate TTS |
| STT | Web Speech API (`SpeechRecognition`) |
| Styling | Tailwind CSS v4 (claymorphism design + Nunito font) |

---

## Project Structure

```text
/
├── frontend/                      # React + Vite SPA
│   ├── index.html                 # Entry HTML (Nunito font + metadata)
│   ├── vite.config.ts             # Vite config + /api dev proxy to :4000
│   └── src/
│       ├── app/                   # App.tsx (Router, QueryClient, lazy pages) & RouteGuards.tsx
│       ├── pages/                 # Landing, Login, Signup, Onboarding, Dashboard, Explorer, Admin, Settings, 404
│       ├── components/            # AnalysisModal, CreateBidModal, TenderCard, DropZone, Navbar, ErrorBoundary, ui/
│       ├── hooks/                 # useApi.ts (TanStack Query hooks)
│       ├── services/              # apiClient.ts (typed Bearer-authenticated REST client)
│       └── lib/                   # AuthContext, LanguageContext, supabase client, auth helpers, mockData
├── backend/                       # Node.js + Express REST API
│   └── src/
│       ├── config/                # env.ts (Zod startup validation)
│       ├── routes/                # /api/v1 route definitions (health, tenders, profile, bookmarks, admin, ai, tts)
│       ├── controllers/           # Thin HTTP controllers
│       ├── services/              # Business logic, AI prompts, RAG orchestration, TTS proxy
│       ├── repositories/          # Database-only layer (user-scoped RLS clients + admin/RAG)
│       ├── middleware/            # requestId, CORS/helmet, serverless rateLimit, JWT auth, Zod validate, errorHandler
│       ├── schemas/               # Re-exports shared Zod schemas
│       ├── errors/                # Typed AppError classes -> { error: { code, message, requestId } }
│       ├── lib/                   # supabase clients, gemini, pdfText, docMatcher, ragUtils, http, logger
│       ├── __tests__/             # Supertest API integration tests
│       ├── app.ts                 # Express app factory
│       └── server.ts              # Local dev server entrypoint
├── api/
│   └── index.ts                   # Vercel Serverless Function entrypoint (dynamic ESM import of backend)
├── shared/                        # @tender-copilot/shared workspace
│   └── src/
│       ├── types/                 # Database & domain DTO TypeScript types
│       ├── schemas/               # Zod request/query validation schemas
│       └── utils/                 # Fuzzy domainsMatch() utility
├── supabase/
│   ├── schema.sql                 # Core tables, enums, RLS policies, trigger, seed data
│   └── migrations/                # Versioned SQL migrations (20261202_rag_tender_chunks.sql)
├── e2e/                           # Playwright end-to-end tests
├── docs/                          # MIGRATION_PLAN.md, ARCHITECTURE.md, API.md
├── .github/workflows/ci.yml       # GitHub Actions CI (lint, type-check, test, build)
├── vercel.json                    # Monorepo buildCommand, outputDirectory, /api & SPA rewrites
└── .env.example                   # Environment variable names (no secrets)
```

---

## Database Schema

- `profiles` — mirrors `auth.users`, stores role (`admin` / `msme` / `explorer`)
- `msme_profiles` — company details, certifications, GST/PAN/Udyam, bank info, past projects
- `tenders` — tender listings with `requirements_json` (JSONB) and `nit_number`
- `bookmarks` — user-to-tender saves
- `tender_chunks` — chunked tender PDF text + 3072-dim `pgvector` embeddings + `match_tender_chunks` RPC

Row-level security ensures users only access their own data via per-request user-scoped Supabase clients on the backend. Active tenders are readable by authenticated users. Admin operations and `tender_chunks` RAG operations use the service-role key strictly on the backend.

---

## AI Pipeline

1. **PDF Extraction & Indexing (`POST /api/v1/ai/analyze-pdf`)** — Extracts structured tender JSON via Gemini (`gemini-2.5-flash`) + Zod validation, then chunks the PDF text and stores `gemini-embedding-001` vectors in `tender_chunks`.
2. **Detailed Summary (`POST /api/v1/ai/summary`)** — Generates the 5-section analysis (`[OVERVIEW]`, `[SCOPE]`, `[FINANCIALS]`, `[ELIGIBILITY]`, `[TIPS]`).
3. **Grounded RAG Chat (`POST /api/v1/ai/chat`)** — Retrieves top-K chunks via `match_tender_chunks` (with `os.tmpdir()` + `MiniSearch` BM25/RRF fallback) and answers in English or Kannada.
4. **Compliance Check (`POST /api/v1/ai/compliance`)** — Runs local NLP matching (`pdf-parse` + `MiniSearch`) first, falling back to Gemini Vision for scanned PDFs/images.

---

## Getting Started

### Prerequisites
- Node.js 20+ (22.x recommended)
- Supabase project with `supabase/schema.sql` and `supabase/migrations/20261202_rag_tender_chunks.sql` applied
- Google AI API key

### 1. Clone and install
```bash
git clone https://github.com/karthikeya3342/tender-copilot.git
cd tender-copilot
npm install
```

### 2. Environment variables
Copy `.env.example` to `.env.local` (and `frontend/.env.local` if running Vite standalone):

| Variable | Scope | Secret | Description |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Frontend | No | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Frontend | No | Supabase public anon key |
| `VITE_API_BASE_URL` | Frontend | No | API base path (`/api/v1`) |
| `VITE_ADMIN_EMAIL` | Frontend | No | Optional admin email UI hint |
| `SUPABASE_URL` | Backend | No | Supabase project URL |
| `SUPABASE_ANON_KEY` | Backend | No | Supabase anon key (JWT verification + user-scoped RLS client) |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend | **Yes** | Supabase service-role key (RAG `tender_chunks` & verified admin ops only) |
| `GOOGLE_AI_API_KEY` | Backend | **Yes** | Google Gemini API key |
| `ADMIN_EMAIL` | Backend | No | Admin email address (defaults to `karthikeya@askd.in`) |
| `CORS_ORIGIN` | Backend | No | Comma-separated CORS allowlist |
| `NODE_ENV` | Backend | No | `development` / `production` |
| `PORT` | Backend | No | Local backend port (default `4000`) |

### 3. Run locally
```bash
npm run build --workspace=shared
npm run dev
```
- Frontend: http://localhost:5173 (proxies `/api/*` to http://localhost:4000)
- Backend: http://localhost:4000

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
# Preview deploy
vercel deploy

# Production deploy
vercel deploy --prod
```

After deploying, ensure your production domain is configured in **Supabase Dashboard → Authentication → URL Configuration → Site URL**.

### Rollback
If a critical issue occurs in production, promote the previous deployment:
```bash
vercel ls --prod
vercel promote https://tender-copilot-crvv0yfvp-karthikeyamaddi3342-2227s-projects.vercel.app
```

---

## Admin Access

`/admin` and `/api/v1/admin/*` require a valid Supabase JWT with `role = 'admin'` (assigned automatically for `ADMIN_EMAIL` or via SQL):

```sql
update public.profiles set role = 'admin' where email = 'your@email.com';
```

---

## Known Limitations

- No live GeM/CPPP integration — tender data is manually uploaded by admin.
- Direct PDF uploads are capped at **3 MB** due to Vercel Serverless Functions' 4.5 MB request body limit.
- `@llamaindex/liteparse` native `linux-x64` binary is unavailable on Vercel serverless; PDF text extraction falls back to `pdf-parse` + Gemini Vision.
- Kannada TTS requires a network call to the `/api/v1/tts` Google Translate TTS proxy.
- Batch upload processes sequentially to stay within AI rate limits.
- Kannada voice input (STT) accuracy depends on browser and OS support.
- See [docs/ARCHITECTURE.md](file:///c:/Users/satis/OneDrive/Desktop/tender-copilot/docs/ARCHITECTURE.md) and [docs/API.md](file:///c:/Users/satis/OneDrive/Desktop/tender-copilot/docs/API.md) for architecture and API details.
