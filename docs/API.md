# API Documentation (`/api/v1`)

All endpoints return JSON. Errors follow the uniform shape:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "requestId": "uuid"
  }
}
```

Authenticated endpoints require `Authorization: Bearer <supabase_access_token>`.

## Health
- `GET /health` & `GET /api/v1/health` — Public health check (`200 { status: "ok", service, timestamp }`).

## Tenders
- `GET /api/v1/tenders?page=1&limit=20&domain=...&search=...` — **Auth required**. Paginated active tenders.

## Profile
- `GET /api/v1/profile/me` — **Auth required**. Current user, resolved role, and `msme_profiles` row.
- `POST /api/v1/profile/onboarding` — **Auth required**. Upserts `msme_profiles` and sets `profiles.role = "msme"`.
- `PUT /api/v1/profile/msme` — **Auth required**. Updates extended MSME profile fields.
- `GET /api/v1/profile/bid` — **Auth required**. Loads saved bid signatory, bank, and past projects.
- `PUT /api/v1/profile/bid` — **Auth required**. Saves bid profile fields.

## Bookmarks
- `GET /api/v1/bookmarks` — **Auth required**. Lists bookmarked tender UUIDs for current user.
- `POST /api/v1/bookmarks` — **Auth required**. Body `{ tenderId: uuid }`. Adds bookmark.
- `DELETE /api/v1/bookmarks/:tenderId` — **Auth required**. Removes bookmark.

## Admin (`role === "admin"` required)
- `GET /api/v1/admin/dashboard` — **Admin required**. Returns `{ stats, recentTenders }`.
- `POST /api/v1/admin/tenders` — **Admin required**. Publishes a new active tender.

## AI & Document Intelligence (Auth + Rate Limit)
- `POST /api/v1/ai/analyze-pdf` — Body `{ fileBase64, mimeType }`. Extracts structured tender JSON + indexes PDF into `tender_chunks`.
- `POST /api/v1/ai/compliance` — Body `{ fileBase64, mimeType, mandatoryDocs }`. Checks mandatory docs via local NLP (`pdf-parse` + `MiniSearch`) with Gemini Vision fallback.
- `POST /api/v1/ai/summary` — Body `{ tender, msme, lang }`. Returns 5-section `TenderAnalysis`.
- `POST /api/v1/ai/chat` — Body `{ messages, tender, msme, lang }`. Grounded RAG tender chat.
- `POST /api/v1/ai/translate` — Body `{ text }`. Translates text to Kannada.

## Text-to-Speech (Rate Limited)
- `GET /api/v1/tts?text=...&lang=kn` — Proxies Google Translate TTS (`audio/mpeg`).
