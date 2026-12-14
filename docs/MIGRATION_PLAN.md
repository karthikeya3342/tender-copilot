# Tender Copilot — Next.js to React + Node.js + Supabase Migration Plan

> **Phase 1 Deliverable (Read-Only Audit)**  
> Source branch: `refactor/split-architecture` (branched from `master` at `ebde89f`).  
> Target stack: **React + Vite + React Router + TanStack Query** (`frontend/`), **Node.js + Express + TypeScript** (`backend/`, hosted as a Vercel Function under `/api`), **Supabase** (existing Postgres + pgvector, Auth).

---

## 1. Pages, Routes, Layouts, and Component Groups

### Layout & Styling
- **`src/app/layout.tsx`**: Root HTML layout loading Google Font `Nunito` (weights 400–900, CSS variable `--font-nunito`), setting `<title>` / `<meta name="description">`, and wrapping children in `LanguageProvider`.
- **`src/app/globals.css`**: Tailwind v4 + custom claymorphism utility classes (`clay-card`, `clay-inset`, `clay-btn`, `clay-badge`, etc.).

### Pages & Routes
| Route | Current File | Client Component | Auth / Role | Purpose |
|---|---|---|---|---|
| `/` | `src/app/page.tsx` | — (Server) | Public; redirects if logged in (`admin` → `/admin`, `msme` → `/dashboard`, `explorer` → `/explorer`) | Marketing landing page |
| `/login` | `src/app/login/page.tsx` | Self (`"use client"`) | Public-only (redirects if logged in) | Email/password sign-in |
| `/signup` | `src/app/signup/page.tsx` | Self (`"use client"`) | Public-only (redirects if logged in); supports `?role=msme` | Role-aware signup (Explorer or MSME with company profile fields) |
| `/onboarding` | `src/app/onboarding/page.tsx` | Self (`"use client"`) | Authenticated | MSME company profile setup |
| `/dashboard` | `src/app/dashboard/page.tsx` | `DashboardClient.tsx` | Authenticated (`msme` / user) | Matched tenders, all tenders, bookmarks, Bring Your Own Tender PDF dropzone, analysis & bid modals |
| `/explorer` | `src/app/explorer/page.tsx` | `ExplorerClient.tsx` | Authenticated (Explorer / any logged-in user) | Browse & search active tenders, bookmarking, analysis modal |
| `/admin` | `src/app/admin/page.tsx` | `AdminClient.tsx` | Admin (currently unguarded in Next.js; will be `admin`-guarded in Phase 2) | Platform stats, publish new tender (manual or AI-extracted from PDF), recent tenders list |
| `/settings` | `src/app/settings/page.tsx` | `SettingsClient.tsx` | Authenticated | Edit MSME profile (company, turnover, GST/PAN/Udyam, address, certifications) |
| `/_not-found` | Next.js default | — | Public | 404 fallback |

### Component Groups
- **Navigation**: `src/components/Navbar.tsx` (brand logo, role-aware links, EN/KN language toggle, sign out).
- **Tender Display & Upload**: `src/components/TenderCard.tsx`, `src/components/DropZone.tsx`.
- **Modals & AI Workflows**:
  - `src/components/AnalysisModal.tsx`: Detailed 5-section AI analysis, mandatory document compliance checker (`/api/compliance`), grounded RAG tender chat (`sendTenderChatMessage`), Kannada translation, TTS (`/api/tts` + Web Speech API) and STT (`SpeechRecognition`).
  - `src/components/CreateBidModal.tsx`: Bid document generator & printable preview, backed by `saveBidProfile` / `loadBidProfile`.
- **UI Primitives**: `src/components/ui/ClayButton.tsx`, `src/components/ui/ClayCard.tsx`, `src/components/ui/StatCard.tsx`.
- **Context & Helpers**: `src/lib/LanguageContext.tsx`, `src/lib/domainMatch.ts`, `src/lib/mockData.ts`, `src/lib/utils.ts`, `src/lib/auth.ts`.

---

## 2. API Routes, Server Actions, Middleware, and Server-Side Data Fetches

### Existing API Routes (`src/app/api/`)
| Method & Path | File | Handler | Purpose |
|---|---|---|---|
| `POST /api/analyze-pdf` | `src/app/api/analyze-pdf/route.ts` | Calls `analyzeTenderPdf(fileBase64, mimeType)` | Extracts structured tender JSON via Gemini and indexes PDF chunks for RAG |
| `POST /api/compliance` | `src/app/api/compliance/route.ts` | Calls `checkDocumentCompliance(fileBase64, mimeType, mandatoryDocs)` | Checks uploaded bid PDF/image against mandatory documents (local NLP first, Gemini Vision fallback) |
| `GET /api/tts` | `src/app/api/tts/route.ts` | Proxies `https://translate.google.com/translate_tts` | Streams `audio/mpeg` for Kannada/English TTS without browser CORS issues |

### Server Actions (`src/app/actions/`)
| File | Exported Functions | Consumers | Notes |
|---|---|---|---|
| `analyzePdf.ts` | `analyzeTenderPdf` | `/api/analyze-pdf` (called by `DashboardClient`, `AdminClient`) | Uses Gemini + Zod + `indexTenderDocument` |
| `compliance.ts` | `checkDocumentCompliance` | `/api/compliance` (called by `AnalysisModal`) | Uses `extractPdfText` + `matchMandatoryDocsLocal` (`MiniSearch`), fallback to Gemini Vision |
| `detailedSummary.ts` | `generateDetailedSummary` | `AnalysisModal.tsx` | Calls Gemini for 5-section `[OVERVIEW]`, `[SCOPE]`, `[FINANCIALS]`, `[ELIGIBILITY]`, `[TIPS]` |
| `tenderChat.ts` | `sendTenderChatMessage` | `AnalysisModal.tsx` | Calls `retrieveTenderContext` (hybrid pgvector + BM25/RRF) + Gemini chat |
| `translate.ts` | `translateToKannada` | `LanguageContext.tsx` | Calls Gemini to translate dynamic text to Kannada |
| `tenders.ts` | `publishTender`, `getAdminStats` | `AdminClient.tsx` | Uses `createAdminClient()` to insert into `tenders` and count rows |
| `bidProfile.ts` | `saveBidProfile`, `loadBidProfile` | `CreateBidModal.tsx` | Reads/updates `msme_profiles` (`authorized_name`, `authorized_designation`, `bank_name`, `bank_branch`, `past_projects`) |
| `updateProfile.ts` | `updateMsmeProfile` | `SettingsClient.tsx` | Updates `msme_profiles` for current user |
| `auth.ts` | `signUp`, `signIn`, `signOut`, `saveMsmeProfile` | **Unused** | Legacy server actions; UI currently uses browser Supabase client directly |

### Middleware (`src/proxy.ts`)
- Refreshes `@supabase/ssr` session cookies on every matched request.
- Redirects **unauthenticated** users on `/dashboard`, `/onboarding`, `/explorer`, `/settings` → `/login`.
- Redirects **authenticated** users on `/login`, `/signup` → `/`.
- **Gap noted**: `/admin` is **not** in `protectedPaths` in `src/proxy.ts`, and `src/app/admin/page.tsx` does not check `user` or `role === "admin"`. Phase 2 will enforce JWT + `admin` role on both frontend route guard and backend `/api/v1/admin/*` endpoints.

### Server-Side Data Fetches (Next.js Server Components)
- `src/app/page.tsx`: `supabase.auth.getUser()` → role redirect.
- `src/app/dashboard/page.tsx`: fetches `msme_profiles` (by `user_id`), `tenders` (`status = 'active'`), `bookmarks` (by `user_id`); falls back to `user.user_metadata` and `mockData`.
- `src/app/explorer/page.tsx`: fetches `tenders` (`status = 'active'`); falls back to `mockTenders`.
- `src/app/admin/page.tsx`: uses `createAdminClient()` to count active `tenders`, `msme_profiles`, and fetch latest 10 `tenders`.
- `src/app/settings/page.tsx`: fetches `msme_profiles` for `user.id`.

---

## 3. Rendering Modes & SEO

| Route | Current Rendering Mode | Target (React SPA) |
|---|---|---|
| `/` | SSR (`force-dynamic`) | Client-rendered (`/` with auth redirect check) |
| `/login`, `/signup`, `/onboarding` | Static shell + Client (`"use client"`) | Client-rendered |
| `/dashboard`, `/explorer`, `/admin`, `/settings` | SSR (`force-dynamic`) | Client-rendered + TanStack Query |

**SEO Features**:
- Only global `metadata` in `src/app/layout.tsx` (`title: "Tender Copilot — MSME Tender Intelligence"`, `description: "AI-powered government tender analysis for MSMEs"`).
- No `sitemap.xml`, `robots.txt`, OpenGraph/Twitter tags, or dynamic per-route metadata.

---

## 4. Auth Flow, Sessions, Cookies, Roles, and Redirects

- **Provider**: Supabase Auth (Email + Password).
- **Current session handling**: `@supabase/ssr` cookies refreshed by `src/proxy.ts`.
- **Target session handling**:
  - Frontend uses `@supabase/supabase-js` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
  - Frontend sends `Authorization: Bearer <access_token>` on all authenticated requests to `/api/v1/*`.
  - Backend middleware verifies the JWT with Supabase and constructs a **per-request user-scoped Supabase client** (`Authorization: Bearer <token>`) so Postgres RLS continues to apply.
  - Service-role client (`SUPABASE_SERVICE_ROLE_KEY`) is used strictly on the backend for `tender_chunks` RAG operations and verified `admin` operations.
- **Roles (`AppRole`)**:
  - `admin`: `user.email === ADMIN_EMAIL` (`karthikeya@askd.in`) or `profiles.role === 'admin'`.
  - `msme`: `user.user_metadata?.role === 'msme'` or `profiles.role === 'msme'`.
  - `explorer`: default role.
- **Role Redirects**:
  - `admin` → `/admin`
  - `msme` → `/dashboard`
  - `explorer` → `/explorer`

---

## 5. Database Schema, RLS, Storage, Functions, and Triggers

### Enums & Tables (`supabase/schema.sql` & `supabase/migrations/20261202_rag_tender_chunks.sql`)
- **Enums**:
  - `public.role`: `'admin' | 'explorer' | 'msme'`
  - `public.tender_status`: `'active' | 'closed' | 'draft'`
- **Tables**:
  - `public.profiles` (`id` PK → `auth.users(id)`, `email`, `role`, `created_at`)
  - `public.msme_profiles` (`id` PK, `user_id` unique → `profiles(id)`, `company_name`, `domain_category`, `turnover_lakhs`, `years_in_business`, `certifications`, plus extended fields: `gst_number`, `pan_number`, `udyam_number`, `phone`, `state`, `city`, `pincode`, `employee_count`, `authorized_name`, `authorized_designation`, `bank_name`, `bank_branch`, `past_projects`)
  - `public.tenders` (`id` PK, `title`, `domain`, `estimated_value_lakhs`, `startup_exemption`, `deadline`, `issuer`, `summary`, `nit_number`, `requirements_json`, `status`, `created_at`)
  - `public.bookmarks` (`id` PK, `user_id` → `profiles(id)`, `tender_id` → `tenders(id)`, `created_at`, unique `(user_id, tender_id)`)
  - `public.tender_chunks` (`id` PK, `tender_id` text, `chunk_index` int, `content` text, `embedding` `vector(3072)`, `created_at`)
- **RLS Policies**:
  - `profiles`: `select`, `insert`, `update` where `auth.uid() = id`.
  - `msme_profiles`: `select`, `insert`, `update` where `auth.uid() = user_id`.
  - `tenders`: `select` where `status = 'active'`; `all` for `profiles.role = 'admin'`.
  - `bookmarks`: `select`, `insert`, `delete` where `auth.uid() = user_id`.
  - `tender_chunks`: no RLS policies defined (accessed server-side via service-role key).
- **Storage Buckets**: None used.
- **Functions & Triggers**:
  - `public.handle_new_user()` + trigger `on_auth_user_created` on `auth.users` (auto-inserts `profiles` row with `admin` for `karthikeya@askd.in`, else `explorer`).
  - `public.match_tender_chunks(query_embedding vector(3072), match_tender_id text, match_count int)` RPC for pgvector cosine similarity search.

---

## 6. Environment Variables, Third-Party Services, Webhooks, Cron

### Environment Variables (Names Only)
| Current (Next.js) | Target Frontend (`VITE_`) | Target Backend (Vercel Function) | Secret? |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `VITE_SUPABASE_URL` | `SUPABASE_URL` | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `VITE_SUPABASE_ANON_KEY` | `SUPABASE_ANON_KEY` | No (public anon) |
| `SUPABASE_SERVICE_ROLE_KEY` | — (never in frontend) | `SUPABASE_SERVICE_ROLE_KEY` | **Yes** |
| `GOOGLE_AI_API_KEY` | — (never in frontend) | `GOOGLE_AI_API_KEY` | **Yes** |
| `ADMIN_EMAIL` | `VITE_ADMIN_EMAIL` (optional UI hint) | `ADMIN_EMAIL` | No |
| *(New)* | `VITE_API_BASE_URL` (defaults `/api/v1`) | `CORS_ORIGIN`, `NODE_ENV`, `PORT` | No |

### Third-Party Services, Webhooks, Cron
- **Supabase**: Auth, Postgres, pgvector.
- **Google Generative AI (`@google/generative-ai`)**: `gemini-2.5-flash` (PDF extraction, detailed summary, compliance vision fallback, chat, translation), `gemini-embedding-001` (3072-dim embeddings).
- **Google Translate TTS**: `https://translate.google.com/translate_tts` proxied via `/api/v1/tts`.
- **Webhooks**: None.
- **Cron jobs**: None.

---

## 7. Other Next.js-Specific Behavior

- `next/font/google` (`Nunito`) → Replace with Google Fonts `<link>` in `frontend/index.html`.
- `next/image` → Not used anywhere.
- `next.config.ts` → `serverExternalPackages: ["@llamaindex/liteparse"]`, `serverActions.bodySizeLimit: "20mb"`, dev-only `NODE_TLS_REJECT_UNAUTHORIZED = "0"`.
- `revalidatePath` in `publishTender` → Replaced by TanStack Query `invalidateQueries` on mutation success.

---

## 8. File & Behavior Mapping Table

| Old Location / Behavior | New Location |
|---|---|
| `src/app/layout.tsx`, `globals.css` | `frontend/index.html`, `frontend/src/app/App.tsx`, `frontend/src/index.css` |
| `src/proxy.ts` | `frontend/src/app/ProtectedRoute.tsx` + `backend/src/middleware/auth.ts` |
| `src/app/page.tsx` | `frontend/src/pages/LandingPage.tsx` |
| `src/app/login/page.tsx` | `frontend/src/pages/LoginPage.tsx` |
| `src/app/signup/page.tsx` | `frontend/src/pages/SignupPage.tsx` |
| `src/app/onboarding/page.tsx` | `frontend/src/pages/OnboardingPage.tsx` |
| `src/app/dashboard/*` | `frontend/src/pages/DashboardPage.tsx` + `frontend/src/features/tenders/*` |
| `src/app/explorer/*` | `frontend/src/pages/ExplorerPage.tsx` |
| `src/app/admin/*` | `frontend/src/pages/AdminPage.tsx` |
| `src/app/settings/*` | `frontend/src/pages/SettingsPage.tsx` |
| `src/components/*` | `frontend/src/components/*` |
| `src/lib/LanguageContext.tsx`, `domainMatch.ts`, `mockData.ts`, `utils.ts`, `auth.ts` | `frontend/src/lib/*` & `shared/src/*` |
| `src/app/api/analyze-pdf/route.ts` + `actions/analyzePdf.ts` | `backend/src/routes/ai.routes.ts` → `POST /api/v1/ai/analyze-pdf` |
| `src/app/api/compliance/route.ts` + `actions/compliance.ts` | `backend/src/routes/ai.routes.ts` → `POST /api/v1/ai/compliance` |
| `src/app/api/tts/route.ts` | `backend/src/routes/tts.routes.ts` → `GET /api/v1/tts` |
| `src/app/actions/detailedSummary.ts` | `backend/src/routes/ai.routes.ts` → `POST /api/v1/ai/summary` |
| `src/app/actions/tenderChat.ts` | `backend/src/routes/ai.routes.ts` → `POST /api/v1/ai/chat` |
| `src/app/actions/translate.ts` | `backend/src/routes/ai.routes.ts` → `POST /api/v1/ai/translate` |
| `src/app/actions/tenders.ts` | `backend/src/routes/tenders.routes.ts` & `admin.routes.ts` (`/api/v1/tenders`, `/api/v1/admin/*`) |
| `src/app/actions/bidProfile.ts`, `updateProfile.ts` | `backend/src/routes/profile.routes.ts` (`/api/v1/profile/msme`, `/api/v1/profile/bid`) |
| `src/features/rag/*`, `src/features/compliance/*`, `src/features/shared/*` | `backend/src/services/*` & `backend/src/lib/*` |
| `src/lib/types/database.ts` | `shared/src/types/database.ts` + Zod schemas in `shared/src/schemas/*` |

---

## 9. External Callback & Webhook URLs

- **Webhooks**: None.
- **OAuth / Email Redirects**: Supabase email/password signup does not currently use OAuth providers; if email confirmation is enabled in Supabase Auth settings, Site URL / Redirect URLs remain on the same domain (`https://tender-copilot.askd.in`).
- **Cron URLs**: None.

---

## 10. Risks & Vercel Functions Limitations

1. **Vercel 4.5 MB Request Body Limit (Important)**:
   - Next.js Server Actions were configured with `bodySizeLimit: "20mb"` for PDF uploads, but **Vercel Serverless Functions enforce a hard 4.5 MB request payload limit**. Sending base64-encoded PDFs > ~3.3 MB binary through `/api/v1/ai/analyze-pdf` or `/api/v1/ai/compliance` will return `413 Payload Too Large` on Vercel.
   - **Options**: (a) Keep direct upload for PDFs ≤ 3.3 MB and show a clear client validation message, or (b) upload larger PDFs directly to Supabase Storage (signed URL) and pass the storage path to `/api/v1`, or (c) host the Express backend on Render if >4.5 MB direct uploads are required.
2. **`@llamaindex/liteparse` (`OCRia-nano-1`) in Serverless**:
   - Native ONNX/OCR dependencies can exceed Vercel Function bundle limits or fail to load native binaries. `pdfText.ts` already falls back to `pdf-parse`, and Gemini Vision handles scanned PDFs. We will verify bundle size on Vercel Preview and keep `pdf-parse` + Gemini Vision as the reliable serverless path.
3. **Ephemeral Filesystem (`.rag-store/`)**:
   - `src/features/rag/store.ts` writes fallback JSON files to `process.cwd()/.rag-store`, which is read-only on Vercel. In production, `tender_chunks` (Supabase pgvector) is used; any local fallback must use `os.tmpdir()` or be disabled in serverless.
4. **In-Memory Rate Limiting**:
   - In-memory rate limiters reset per serverless cold start. We will use a serverless-compatible approach (e.g. Supabase/Postgres or Redis-backed rate limiting, or clean fallback with documented behavior if no Redis URL is configured).
5. **Client-Side SSR/Auth Flash**:
   - Without server-side redirects before first paint, unauthenticated/wrong-role users could briefly see a flash of protected UI. Mitigated with an auth-initializing gate before rendering protected routes.

---

## 11. Parity Checklist (User Flows)

- [ ] **Landing Page (`/`)**: Loads marketing page when logged out; redirects logged-in users by role (`admin` → `/admin`, `msme` → `/dashboard`, `explorer` → `/explorer`).
- [ ] **Sign Up (`/signup`)**: Explorer & MSME registration (`?role=msme`), creates Supabase user + `msme_profiles` row, redirects to `/explorer` or `/dashboard`.
- [ ] **Sign In (`/login`)**: Email/password login, error handling, role-based redirect.
- [ ] **Onboarding (`/onboarding`)**: MSME profile creation and role update to `msme`, redirects to `/dashboard`.
- [ ] **Dashboard (`/dashboard`)**: Displays MSME stats, matched tenders tab, all tenders tab, bookmarked tenders tab, bookmark toggle, and "Bring Your Own Tender" PDF upload (`/api/v1/ai/analyze-pdf`).
- [ ] **Explorer (`/explorer`)**: Lists active tenders, search/filter by domain, open AnalysisModal.
- [ ] **Tender Analysis Modal**:
  - [ ] 5-section AI detailed summary (`POST /api/v1/ai/summary`)
  - [ ] Mandatory document compliance check (`POST /api/v1/ai/compliance`)
  - [ ] Grounded RAG chat (`POST /api/v1/ai/chat`)
  - [ ] English / Kannada UI + AI translation (`POST /api/v1/ai/translate`) + TTS (`GET /api/v1/tts`) + Voice STT
- [ ] **Create Bid Modal**: Loads & saves bid profile (`GET/PUT /api/v1/profile/bid`) and generates printable bid document.
- [ ] **Settings (`/settings`)**: Loads & updates extended MSME profile (`GET/PUT /api/v1/profile/msme`).
- [ ] **Admin (`/admin`)**: Protected to `admin` role; displays platform stats, recent tenders, manual tender publish, and PDF auto-fill (`POST /api/v1/ai/analyze-pdf` + `POST /api/v1/admin/tenders`).
- [ ] **Sign Out & 404**: Sign out clears session and redirects to `/login`; unknown routes render 404 page.
