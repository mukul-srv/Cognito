---
title: Development and Deployment
tags: [cognito, development, deployment]
---

# Development and Deployment

## Requirements

- Node.js 20.9+ per README (CI currently uses Node 22).
- Python 3.11+ per README (CI uses Python 3.12).
- Git and npm.

## Local setup

From repository root:

```sh
cd frontend
npm ci
```

Optional backend:

```sh
cd ../backend
npm ci
python -m pip install -r requirements.txt
```

Start API in one terminal from `backend/`:

```sh
npm start
```

Start frontend in another terminal from `frontend/`:

```sh
npm run dev
```

Open `http://localhost:5173`. Vite mode is the unauthenticated UX demo. Backend listens at port 3030 and `/health` reports status/uptime. CSV analyzer works without provider keys. Chat/recommend/summarize require API keys and explicit backend `COGNITO_ENABLE_LOCAL_AI=true` opt-in in local development.

## Environment variables

### Frontend

| Name | Required when | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | Production build | Public API origin; required in PROD, trimmed and trailing slash removed |
| `VITE_CLERK_PUBLISHABLE_KEY` | Production build | Initializes Clerk; build/runtime throws without it |
| `VITE_CLOUDINARY_CLOUD_NAME` | Production attachments | Cloudinary unsigned upload account |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Production attachments | Unsigned preset |

Development API origin is hardcoded to `http://localhost:3030`; Cloudinary values are intentionally omitted in DEV. Frontend Vite env files use the `VITE_` prefix and are bundled at build time.

### Backend

| Name | Purpose / constraint |
|---|---|
| `PORT` | HTTP listen port; default 3030 |
| `NODE_ENV` | `production` activates Clerk auth and disables local-only provider opt-in path |
| `VERCEL` | Exact value `1` also activates production auth |
| `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Both required when production auth enabled |
| `CORS_ORIGINS` | Required with production auth; comma-separated exact origin list |
| `TRUST_PROXY_HOPS` | Non-negative integer; enables Express trust proxy at that exact hop count |
| `COGNITO_ENABLE_LOCAL_AI` | Exact `true` enables provider-backed routes only outside production |
| `GROQ_API_KEY` | Chat provider key; absent key makes chat return 503 |
| `GROQ_MODEL` | Optional text chat model override |
| `GROQ_VISION_MODEL` | Optional vision model override |
| `YOUTUBE_API_KEY` | YouTube Data API key for recommendations |
| `GOOGLE_API_KEY` | Google GenAI key for summary generation |
| `GEMINI_MODEL` | Optional summary model override |
| `PYTHON_BIN` | Optional Python executable override |

Create local env files yourself; `.gitignore` excludes `.env`. Do not put credentials in notes or tracked example values.

## Frontend commands (from `frontend/`)

- `npm run dev` — local open demo.
- `npm run build` — production build; requires API URL and Clerk publishable key.
- `npm run preview` — serve production output locally; it requires sign-in setup and configured production variables.
- `npm run lint` — ESLint.
- `npm run typecheck` — TypeScript app check.

Backend has `npm start` and `npm run dev` (`node --watch index.js`). The backend package's `test` script is a placeholder that exits with “no test specified”; CI uses lint/type/syntax/audit checks rather than application behavior tests.

## Production frontend

Set `VITE_API_BASE_URL` to the deployed API HTTPS origin and `VITE_CLERK_PUBLISHABLE_KEY` to the correct Clerk publishable key before `npm run build`. Optionally configure Cloudinary. Host `frontend/dist` as static content and rewrite unknown paths (for example `/dashboard`) to `index.html`. Configure frontend domain as Clerk allowed origin and redirect URL.

## Production API

Provide Clerk publishable + secret keys, `CORS_ORIGINS` containing exact frontend origins, and the provider keys needed for enabled features. Set `NODE_ENV=production`. Configure `TRUST_PROXY_HOPS` only when behind known proxies. Keep frontend and API deployment URLs separate in their respective environment variables.

Container option in README: `docker build -t cognito-api ./backend` from repo root; run with env file and port mapping. The development guide also documents `docker build -f backend/Dockerfile backend`, which uses backend as build context. The Dockerfile installs Node dependencies and Python requirements and launches `node index.js` as non-root. These are two different build-context examples; use the command matching the selected Docker context and verify the resulting image includes the same backend files.

## CI

`.github/workflows/ci.yml` runs on push and pull request. Frontend job uses Node 22, `npm ci`, moderate-level npm audit, lint, typecheck, and production build with placeholder API/Clerk values. Backend job uses Node 22/Python 3.12, npm audit, installs Python requirements, compiles Python files, and runs `node --check index.js`. CI does not call provider APIs. CI is not evidence that provider credentials, deployed auth, or UI behavior work in production.

## Documentation consistency note

`README.md` and `docs/development.md` are useful setup sources. Check environment defaults against `backend/index.js` and `frontend/src/config.ts` when they change; code is the execution authority.
