# Cognito development and deployment

## Local development

Install Node.js 20.9 or newer and Python 3.11 or newer. In `frontend/`, run `npm ci`. In `backend/`, run `npm ci` and `python -m pip install -r requirements.txt`.

Copy `frontend/.env.example` to `frontend/.env` and `backend/.env.example` to `backend/.env`. Add Groq, YouTube Data API, and Google Gemini keys for the features you need. Run `npm start` from `backend/`, then `npm run dev` from `frontend/`. Local Vite development runs as an unauthenticated demo; provider-backed routes are disabled unless `COGNITO_ENABLE_LOCAL_AI=true`. API auth is enforced when `NODE_ENV=production` or when deployed on Vercel.

## Production configuration

The frontend production build requires `VITE_API_BASE_URL` and `VITE_CLERK_PUBLISHABLE_KEY`. Configure `VITE_API_BASE_URL` to the public HTTPS origin of the backend. Optional Cloudinary credentials enable chat file uploads.

The backend production service requires `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, and `CORS_ORIGINS` (a comma-separated list of exact frontend origins), plus the AI provider keys for enabled tools. The backend validates Clerk session tokens on all `/api/*` routes. `/health` is intentionally public for platform health checks.

The backend launches Python subprocesses, so deploy it as a container with both Node and Python installed. From the repository root, build with `docker build -f backend/Dockerfile backend` and run with `docker run --env-file backend/.env -p 3030:3030 <image>`. Set `TRUST_PROXY_HOPS` to the exact number of trusted reverse proxies when deploying behind a load balancer. The container installs the Python requirements and npm production dependencies and runs as the unprivileged Node user.

## Automated checks

GitHub Actions runs frontend lint, type checking, production build, and dependency audit, plus backend dependency audit, Python syntax compilation, and Node syntax checks. These checks do not call external AI providers.
