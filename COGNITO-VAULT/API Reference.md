---
title: API Reference
tags: [cognito, api]
---

# API Reference

Default local origin is `http://localhost:3030`. `PORT` overrides it. Production frontend must set `VITE_API_BASE_URL` to the deployed API origin.

## Middleware and common behavior

- `GET /health` and `GET /` are public.
- If `NODE_ENV=production` or `VERCEL=1`, Clerk middleware is enabled and all `/api/*` routes require a valid Clerk session (`Authorization: Bearer <token>`).
- `POST /api/chat`, `/api/recommend`, and `/api/summarize` require provider opt-in outside production: `COGNITO_ENABLE_LOCAL_AI=true` and non-production environment. The analyzer does not use provider opt-in.
- Global rate limit: 30 requests per 60 seconds (standard rate-limit headers; no legacy headers).
- JSON body limit: 2 MiB. CORS allows configured exact origins; default local origins are localhost ports 5173–5175 and 4173. Requests without an Origin are allowed (for non-browser health clients).
- Reverse proxy trust is disabled unless integer `TRUST_PROXY_HOPS` is greater than zero.
- Python worker maximum runtime 90 seconds, stdout 2 MiB. Upload maximum 10 MiB.

## Routes

| Method | Path | Input | Success |
|---|---|---|---|
| `GET` | `/health` | none | `{ "status": "ok", "uptime": number }` |
| `GET` | `/` | none | Plain text “Cognito backend is running.” |
| `POST` | `/api/chat` | JSON `{ "message": string }` or `{ "messages": [...] }` | `{ "reply": string }` |
| `POST` | `/api/analyze/upload` | multipart form field `file`, one CSV | `{ "fileName", "fileType", "fileSize", "analysis1": string[] }` |
| `POST` | `/api/recommend` | JSON `{ "topic": string }` | `{ "recommendations": [{ topic, subtopic, videos: [...] }] }` |
| `POST` | `/api/summarize` | JSON `{ "videoUrl": string }` | `{ "summary": string, "title": string|null }` |

## Validation highlights

### Chat

1–20 messages, roles limited to user/assistant. Text length max 22,000 characters. Vision form accepts user content only, 1–4 content parts, text parts, and up to 3 images. Images must be HTTPS URLs on `res.cloudinary.com`.

### Analyzer

Only `.csv`, exactly one file, up to 10 MiB. Data columns must be `Topic`, `Correct`, `Time_Taken`; invalid rows are excluded by Python. API failures for malformed/invalid data return 422; oversized upload returns 413.

### Recommendations

Trimmed topic must be 1–200 characters. Missing YouTube key or downstream failure becomes 502 at the Express route. Matching is against the bundled catalog.

### Summarization

URL max 2048 characters. Protocol must be HTTP(S); host must be on backend allowlist (`youtube.com`, `www.youtube.com`, `m.youtube.com`, `youtu.be`, `www.youtube-nocookie.com`). Worker validates video ID again. Transcript/provider errors may return 422 or 502 according to where they are caught.

## Error status conventions

Common responses: 400 invalid input/upload, 401 unauthenticated production request, 403 disallowed CORS origin, 413 request/file too large, 422 rejected analyzer/summarizer content, 429 rate limit, 502 provider/worker/response failure, 503 provider unavailable or local provider opt-in missing, 500 unexpected backend error. Error bodies use `{ "error": string }`.

See [[Feature Workflows]] for detailed internal pipelines and [[Development and Deployment]] for environment setup.
