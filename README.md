# TenderCopilot

> LinkedIn for government tenders — built for Indian MSMEs.

The central government reserves **25% of all public tenders exclusively for MSMEs**. Most small businesses never claim that share because the process is buried in paperwork, legal jargon, and portals that assume you already know what you're doing.

TenderCopilot fixes that. It reads the tender so you don't have to, tells you if you qualify, answers your questions in Kannada or English, and generates a print-ready bid document — all in under 15 minutes.

**Live:** https://tender-copilot-xi.vercel.app

---

## The Problem

Government procurement portals like GeM and CPPP do not offer any public API or integration layer. There is no way to programmatically pull tender data from them. So for this version, admins upload tender PDFs directly, the AI extracts all structured information, and it gets stored in our own database. The architecture is built so that once these portals open up an API, the manual upload step can be replaced with an automated sync without touching the rest of the system.

---

## Features

### For MSMEs
- **Profile-based matching** — Enter your domain, turnover, years in business, and certifications. Dashboard shows only tenders you can actually apply for.
- **Detailed AI Analysis** — Every tender gets broken down into Scope of Work, Financial Details, Eligibility Assessment, and Bidding Tips.
- **Eligibility Checklist** — Instant pass/fail for turnover, experience, EMD, domain match, and certifications. Startup exemptions flagged automatically.
- **Fuzzy Domain Matching** — "Civil & Construction" correctly matches "Civil Engineering" tenders. No missed opportunities due to label differences.
- **AI Chat Assistant** — Ask anything about a specific tender. "What is the EMD amount?", "Am I eligible as a startup?", "What documents do I need?" The AI knows that tender inside out.
- **Pre-Flight Compliance Check** — Upload your draft bid package (PDF/ZIP). AI checks it against the mandatory document list and tells you what's missing before you submit.
- **Bid Document Generator** — Fill in your quote, approach, and past projects. The tool generates a properly structured government bid PDF in the two-envelope format with declarations, performance security, integrity pact, and document checklist.
- **Bid Profile Persistence** — Signatory details, bank info, and past projects saved to your account. Never re-enter for the next tender.
- **Bookmarks** — Save tenders to revisit later.
- **Language Toggle** — Full Kannada/English switch. AI replies, analysis, labels — everything switches.
- **Text-to-Speech** — Listen to tender summaries and AI chat replies. Works in both English and Kannada.
- **Voice Input** — Speak your question in the chat instead of typing.

### For Admins
- **Smart Upload Pipeline** — Drop a tender PDF. AI extracts title, NIT number, issuer, deadlines, EMD, eligibility requirements, and summary. Review the auto-filled form, then publish to Supabase in one click.
- **Batch Upload** — Upload 10–20 PDFs at once. AI analyzes and publishes each one sequentially, automatically. All batch tenders set to startup exemption OFF.
- **Published Tenders Table** — View all live tenders with domain, value, and deadline at a glance.

### Profile Settings
- Edit company name, domain, turnover, years, employee count, phone
- Add/remove certifications (common presets + custom)
- GST, PAN, Udyam registration numbers
- State, city, pincode

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Hosting | Vercel |
| Database + Auth | Supabase (PostgreSQL + RLS) |
| AI Model | Google Gemma 4 27B IT |
| Translation | MyMemory API |
| TTS (English) | Web Speech API |
| TTS (Kannada) | Next.js proxy to Google Translate TTS |
| STT | Web Speech API (SpeechRecognition) |
| Styling | Tailwind CSS (clay/neumorphic design) |

---

## Project Structure

```
src/
├── app/
│   ├── actions/                # Server actions (AI, Supabase, auth)
│   │   ├── analyzePdf.ts       # PDF to structured tender JSON via Gemma
│   │   ├── tenderChat.ts       # AI chat per tender
│   │   ├── detailedSummary.ts  # Full 4-section tender analysis
│   │   ├── compliance.ts       # Bid doc compliance check
│   │   ├── tenders.ts          # Publish tender to Supabase
│   │   ├── bidProfile.ts       # Save/load bid profile
│   │   ├── translate.ts        # EN to KN via MyMemory
│   │   └── updateProfile.ts    # Update MSME profile
│   ├── api/tts/route.ts        # Kannada TTS proxy (Google Translate)
│   ├── admin/                  # Admin dashboard + batch upload
│   ├── dashboard/              # MSME matched tenders + bookmarks
│   ├── explorer/               # Public tender browser
│   ├── settings/               # Profile settings page
│   ├── onboarding/             # First-time MSME setup
│   ├── login/ signup/          # Auth pages
│   └── page.tsx                # Landing + role-based redirect
├── components/
│   ├── AnalysisModal.tsx        # Full tender deep-dive (chat, TTS, eligibility)
│   ├── CreateBidModal.tsx       # Bid document generator + PDF export
│   ├── TenderCard.tsx           # Tender listing card with eligibility preview
│   ├── Navbar.tsx               # Navigation + language toggle
│   └── DropZone.tsx             # Drag-and-drop file upload
├── lib/
│   ├── LanguageContext.tsx      # EN/KN language provider + MyMemory translate
│   ├── domainMatch.ts           # Fuzzy domain matching with keyword groups
│   ├── mockData.ts              # Tender + MSME types
│   ├── supabase/                # User-scoped + admin (service role) clients
│   └── types/database.ts        # Full generated DB type definitions
└── proxy.ts                     # Auth middleware (protected route enforcement)

supabase/
└── schema.sql                   # Full schema + RLS policies + seed + migrations
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- Supabase project
- Google AI API key

### 1. Clone and install

```bash
git clone https://github.com/karthikeya3342/tender-copilot.git
cd tender-copilot
npm install
```

### 2. Environment variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GOOGLE_AI_API_KEY=your_google_ai_key
```

### 3. Set up Supabase

Run `supabase/schema.sql` in Supabase Dashboard → SQL Editor.

This creates all tables, RLS policies, enums, the auto-profile trigger on signup, and seeds 6 sample tenders.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Database Schema

```
profiles          — mirrors auth.users, stores role (admin/msme/explorer)
msme_profiles     — company details, certifications, bank info, past projects
tenders           — tender listings with requirements_json (JSONB)
bookmarks         — user to tender saves
```

Row-level security ensures users only access their own data. Tenders are publicly readable (active status only). Admin operations bypass RLS using the service role key.

---

## AI Pipeline

### Single PDF
1. Admin drops a PDF. `FileReader` converts it to base64.
2. `analyzeTenderPdf` sends the base64 to Gemma 4 with a strict JSON schema prompt.
3. Model returns structured data: title, NIT number, issuer, deadlines, EMD, requirements, summary.
4. Admin reviews the auto-filled form and publishes to Supabase.

### Batch PDF
Same pipeline, runs sequentially across all selected files. No review step — publishes automatically with startup exemption forced OFF.

### Chat and Analysis
- `generateDetailedSummary` generates a 4-section analysis for every tender.
- `sendTenderChatMessage` answers questions with the full tender context injected into the prompt.
- Both use `extractAnswerBlock()` to strip any echoed prompt instructions or chain-of-thought reasoning the model outputs before the actual answer.

---

## Deployment

```bash
npm install -g vercel
vercel login
vercel --prod
```

Set these env vars in Vercel project settings before deploying:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GOOGLE_AI_API_KEY`

After deploying, add your Vercel domain to Supabase under Authentication → URL Configuration → Site URL.

---

## Admin Access

The admin dashboard at `/admin` is open without login. To publish tenders, your Supabase profile must have `role = 'admin'`. Set it manually:

```sql
update public.profiles set role = 'admin' where email = 'your@email.com';
```

---

## Known Limitations

- No live GeM/CPPP integration — tender data is manually uploaded by admin
- Kannada TTS requires a network call to Google Translate TTS proxy
- Batch upload processes sequentially to stay within AI rate limits
- Kannada voice input (STT) accuracy depends on browser and OS support

---

## Built At

Hackathon project built to solve real procurement barriers for Indian MSMEs.
