---
title: Security and Privacy
tags: [cognito, security, privacy]
---

# Security and Privacy

## Trust boundaries

```text
Browser-held user data  → localStorage (not encrypted by this app)
Browser API requests    → Express, with Clerk bearer auth in production
Express                 → Groq / YouTube / Google APIs for relevant features
Express                 → local Python child process for CSV/video tasks
CSV upload              → OS temp directory, removed after analyzer callback
Chat attachments        → unsigned Cloudinary preset in production configuration
```

## Authentication

The Vite development experience bypasses Clerk intentionally. API auth enforcement is activated for Node production or Vercel environment. In that state, startup fails if either Clerk secret or publishable key is missing, and also fails if CORS origins are absent. The backend uses `@clerk/express` and requires `isAuthenticated` on API routes. The frontend's production request helper gets a Clerk token and sends it as Bearer authorization.

This product's production gating is not a substitute for correct deployment configuration. If deployed with an environment that does not set `NODE_ENV=production` and does not set `VERCEL=1`, backend auth middleware is not activated. Use a production environment deliberately.

## Input controls and resource bounds

- CORS uses exact configured origin strings.
- Global rate limit is 30 requests/minute.
- JSON is capped at 2 MiB; CSV upload one file, `.csv` extension, 10 MiB.
- Python worker input is passed as argv, not assembled shell source; runtime is capped at 90 seconds and stdout at 2 MiB.
- YouTube summarizer restricts schemes and hosts in Express and checks video ID in Python.
- Chat only permits image URLs on Cloudinary HTTPS host and caps image count and text size.
- Python transcript input is capped at 100,000 characters.
- The summarization prompt tells Gemini to treat transcript text as source material, not instructions.
- `TRUST_PROXY_HOPS` must be a non-negative integer and should match actual trusted proxy count.

## Data handling facts

- Study history is saved in localStorage; this app does not encrypt it, upload it for account sync, or put it in a project database.
- Production keys are user-ID namespaced locally, but localStorage is accessible to scripts running in the same origin.
- The analyzer deletes the temporary uploaded CSV after the Python callback; analysis history stores selected topic names and file metadata.
- Chat prompts and images are sent to Groq; video recommendation queries go to YouTube Data API; video transcript text is sent to Google Gemini; the summarizer may request public YouTube oEmbed metadata.
- Chat attachment uploads use Cloudinary unsigned upload preset when configured. Unsigned preset and cloud name are frontend env settings, so configure restrictions at the provider.
- `.env` files and upload contents are ignored by Git according to `.gitignore`; never commit secrets.

## Operational hardening in source

The backend disables `x-powered-by`, rate-limits all routes, limits body/upload/worker output/runtime, logs bounded worker diagnostics, cleans analyzer uploads, gracefully handles SIGINT/SIGTERM, and exits on uncaught exception or rejection. Docker runs as non-root `node` user.

## Known boundaries and review points

- No database, at-rest encryption, cross-device sync, or server-side account export exists in this repository.
- The local dev API is open to callers and provider routes are gated by opt-in, not authentication. Do not expose it as a public service.
- Cloudinary upload is unsigned by design; use a narrowly scoped upload preset and only enable it for the intended content types.
- The README and development guide list example provider model defaults. Provider/model availability can change outside this source; confirm deployed configuration with provider documentation.
- The code applies both CORS and Clerk but CORS alone is not authentication.
- No automated security threat-model document or external infrastructure configuration is included in the inspected repo.
