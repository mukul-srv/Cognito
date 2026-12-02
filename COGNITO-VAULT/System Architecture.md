---
title: System Architecture
tags: [cognito, architecture]
---

# System Architecture

## Runtime shape

```text
Browser
  React + TypeScript + Vite SPA
  ├─ Clerk React (production only)
  ├─ React contexts: saved library, toast messages, API auth namespace
  ├─ localStorage: study records and shared focus timer snapshot
  └─ fetch → Express API
              ├─ Groq chat completion (text or vision)
              ├─ temporary CSV upload → Python/pandas analyzer
              ├─ Python TF-IDF catalog matching → YouTube Data API
              └─ Python transcript retrieval → Google Gemini; optional YouTube oEmbed title
```

The repository contains two independently installable packages: `frontend/` and `backend/`. The frontend is a static SPA. The backend is a Node HTTP service that invokes Python child processes for analysis, recommendations, and summaries.

## Frontend boot and routes

`frontend/src/main.tsx` mounts React StrictMode. In development it renders the app without Clerk; in production it requires `VITE_CLERK_PUBLISHABLE_KEY`, wraps the app in `ClerkProvider`, and provides `getToken` and the user ID to `ApiAuthProvider`. `App.tsx` uses BrowserRouter and lazy-loads each route with a shared Suspense loader.

Routes:

| Path | Page | Access |
|---|---|---|
| `/` | LandingPage | Public |
| `/dashboard` | Dashboard | Open in Vite dev; `SignedIn` in production |
| `/library` | Library | Open in Vite dev; `SignedIn` in production |
| `/focus-popup` | FocusPopup | Open in Vite dev; `SignedIn` in production |

The authenticated layout composes ToastProvider and AppProvider around protected workspace routes. Global CSS and StudyMotifLayer wrap all pages.

## Data ownership and context

`AppContext` is the client-side store for chat messages, analysis results, recommendation sets, video summaries, focus sessions, backup metadata, current tool, and a one-shot topic handoff. It serializes most records to localStorage and normalizes dates on read. Its storage key namespace is plain in demo mode, and gains `:<Clerk user ID>` in production.

The focus timer is implemented separately in `useFocusTimer.ts`; it stores a timestamp-based timer snapshot in localStorage and listens to cross-tab storage updates. Dashboard metrics are calculated from the context collections, not from server analytics.

## API calls and provider boundaries

Components call the API directly using `API_BASE_URL` from `frontend/src/config.ts`. Development hardcodes `http://localhost:3030`; production uses the required `VITE_API_BASE_URL`. `useApiAuthHeaders()` returns no header in DEV and a Clerk bearer token in production.

The Express API applies global rate limiting, CORS, JSON body limits, route-specific validation, and (when production auth is enabled) Clerk middleware. Provider-backed routes are disabled in ordinary local operation unless `COGNITO_ENABLE_LOCAL_AI=true`. CSV upload is local computation and does not use the provider opt-in middleware.

## Backend to Python

`backend/index.js` launches Python using `child_process.spawn`, passes validated values as individual argv entries, inherits environment variables, caps stdout at 2 MiB and execution at 90 seconds, and captures bounded stderr for server logs. CSV files land in the OS temporary directory and are deleted after processing. The API parses the scripts' JSON stdout and maps failures to HTTP errors.

## Deployment model

The frontend is built with Vite to `frontend/dist` and needs SPA fallback routing for deep links. The API listens on port 3030 by default and can be packaged with `backend/Dockerfile`; its container installs Node production dependencies and a Python virtual environment and runs as the unprivileged `node` user. No production URL, provider account, or host is committed.

## Important design choice: browser-owned library

Clerk authenticates access to production endpoints; it does not imply database-backed library sync. User content remains localStorage data. JSON backup/restore is implemented in the browser. This choice keeps the backend stateless for study history, but means device/browser portability is manual.
