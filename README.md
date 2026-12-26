# Cognito

![Cognito study desk with a red index tab moving between ruled notes](docs/readme/banner.svg)

Which topic took the longest, and how often did you get it right? Cognito turns a practice log into a starting point for your next study session. Ask follow-up questions, find a video lesson and set a focus timer.

[Run the demo](#local-demo-no-login) · [Deployment guide](docs/development.md) · [API reference](#api-reference)

<details>
<summary>See the desk, dashboard and study workspace</summary>


<div align="center">

| **01 — Start here** | **02 — Your workspace** |
|:---:|:---:|
| ![Cognito landing page](docs/screenshots/landing.png) | ![Cognito dashboard](docs/screenshots/dashboard.png) |
| Landing page | Dashboard |

<br />

### Study tools, kept together

![Cognito study workspace](docs/screenshots/study-workspace.png)

Study workspace — AI Brainstorm

</div>
</details>

## What you can do

| Tool | Use it to |
|---|---|
| **AI Brainstorm** | Ask questions and work through ideas with a study assistant. |
| **File Analyzer** | Review a CSV of topic accuracy and time spent to spot areas to revisit. |
| **Video Recommender** | Find YouTube lessons related to a topic in the bundled study catalog. |
| **Video Summarizer** | Turn a YouTube video with an available transcript into revision notes. |
| **Focus Flow** | Set a study intention and run a focus timer. |
| **Library** | Browse saved study material and export or restore a local backup. |

Study history and library data are stored in the browser’s local storage. They are specific to that browser profile and are not synced across devices.

<details>
<summary>Local demo vs. production</summary>


| | **Local demo** | **Production site** |
|---|---|---|
| Start URL | `http://localhost:5173` | The URL assigned by your deployment host |
| Sign in | **Not required.** Vite development mode opens the workspace directly. | **Required.** Clerk sign-in protects dashboard, library, focus routes, and API actions. |
| Clerk key | Not needed | `VITE_CLERK_PUBLISHABLE_KEY` is required to build and run the frontend |
| Provider-backed tools | Disabled by default; explicit local opt-in required | Require a deployed backend and provider keys |
| Data storage | Browser local storage | Browser local storage |

> **No production hostname is configured in this repository.** The production URL is the domain assigned to your frontend deployment. Add that origin to the backend’s `CORS_ORIGINS` setting.

</details>

## Local demo, no login

### Requirements

- Node.js 20.9 or newer
- Python 3.11 or newer for CSV analysis and Python-backed video features

From the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). The React and Vite demo needs no account or API keys.

### Analyze a practice log

![File Analyzer sends a CSV to the Express API. Python groups results by topic to report accuracy and time.](docs/readme/analysis.svg)

Save this as `practice.csv` and upload it in **File Analyzer** after starting the API. Use `1` for correct, `0` for incorrect and seconds for `Time_Taken`.

```csv
Topic,Correct,Time_Taken
Fractions,1,24
Decimals,1,19
Fractions,0,54
```

Start the API in a second terminal from the repository root:

```sh
cd backend
npm ci
python -m pip install -r requirements.txt
npm start
```

The API listens on **http://localhost:3030** by default. Check it at [http://localhost:3030/health](http://localhost:3030/health). Provider-backed AI and video actions stay disabled in local development unless you opt in; the interface and local CSV analyzer remain available for UX testing.

<details>
<summary>Enable AI and video tools locally</summary>

Create `backend/.env` and set `COGNITO_ENABLE_LOCAL_AI=true` to opt in:

```dotenv
GROQ_API_KEY=your-groq-key
YOUTUBE_API_KEY=your-youtube-data-api-key
GOOGLE_API_KEY=your-gemini-key

PORT=3030
CORS_ORIGINS=http://localhost:5173,http://localhost:4173
GROQ_MODEL=openai/gpt-oss-120b
GROQ_VISION_MODEL=qwen/qwen3.8-27b
GEMINI_MODEL=gemini-3.8-flash
# Optional: explicitly enable provider-backed AI/video calls on localhost.
# COGNITO_ENABLE_LOCAL_AI=true
# Optional when Python is not available on PATH:
# PYTHON_BIN=C:\Python312\python.exe
```

Local provider calls stay disabled by default, even if provider variables exist in `backend/.env`. To use local AI/video integrations, set `COGNITO_ENABLE_LOCAL_AI=true`. The CSV analyzer is local Python processing and does not need that opt-in. The frontend demo always uses `http://localhost:3030` and disables Cloudinary uploads in development.

For a concise setup and deployment checklist, see the [development guide](docs/development.md).

For chat attachments, configure a Cloudinary unsigned upload preset in `frontend/.env`:

```dotenv
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-unsigned-upload-preset
```

</details>

## Public deployment, no login

Deploy the `frontend/` folder to Vercel with the server-side variables `GROQ_API_KEY`, `GOOGLE_API_KEY` and `YOUTUBE_API_KEY`, and leave every `VITE_` variable unset. Chat, video search and summaries run through `frontend/api/`; CSV analysis runs in the browser. Usage caps are in `frontend/api/_lib/util.js`. `npm run smoke -- <url>` checks a deployed site with real calls.

## Production deployment, login required

Production builds use Clerk. Follow the [deployment checklist](docs/development.md) and keep secret keys on the API server.

<details>
<summary>Frontend, API and Docker configuration</summary>

Configure the production frontend environment before building:

```dotenv
VITE_CLERK_PUBLISHABLE_KEY=pk_live_your-clerk-publishable-key
VITE_API_BASE_URL=https://your-api-host.example
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-unsigned-upload-preset
```

Then build and serve the static output from `frontend/dist`:

```sh
cd frontend
npm ci
npm run build
```

Set the production frontend domain in Clerk’s allowed origins and redirect URLs. Configure the API deployment with its provider keys and a comma-separated `CORS_ORIGINS` containing the production frontend origin. The backend defaults to port `3030` when run as a Node service. Use the actual URLs supplied by your frontend and API hosts in the environment variables; this repository does not assume a hosting provider or domain.

Set these variables on the **production API** deployment as well:

```dotenv
NODE_ENV=production
CLERK_PUBLISHABLE_KEY=pk_live_your-clerk-publishable-key
CLERK_SECRET_KEY=sk_live_your-clerk-secret-key
GROQ_API_KEY=your-groq-key
YOUTUBE_API_KEY=your-youtube-data-api-key
GOOGLE_API_KEY=your-gemini-key
CORS_ORIGINS=https://your-production-frontend.example
```

Production API routes reject requests without a valid Clerk session token. `/health` remains public for deployment health checks. The local API stays open when run with the default development environment, so the no-login Vite demo can be explored without Clerk credentials. Configure your frontend host to serve `frontend/dist` and rewrite unknown app paths (such as `/dashboard`) to `index.html` for client-side routing.

The API includes a Dockerfile with Node.js and the Python runtime needed by its study tools. Build and run it from the repository root with a local, untracked `backend/.env.production` containing the production API variables:

```sh
docker build -t cognito-api ./backend
docker run --env-file backend/.env.production -p 3030:3030 cognito-api
```

Keep the frontend and API on their respective deployment URLs; put the API URL in `VITE_API_BASE_URL` before building the frontend.

To inspect a production build locally, run `npm run preview` after configuring a Clerk publishable key. Vite preview runs the production build, so it **does require sign-in**.

</details>

## API reference

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/health` | API health and uptime |
| `POST` | `/api/chat` | Chat with `{ "message": "..." }` or a `messages` array |
| `POST` | `/api/analyze/upload` | Analyze one CSV upload using multipart field `file` |
| `POST` | `/api/recommend` | Recommend videos for `{ "topic": "..." }` |
| `POST` | `/api/summarize` | Summarize `{ "videoUrl": "https://www.youtube.com/watch?v=..." }` |

CSV files need `Topic`, `Correct` (`0` or `1`), and `Time_Taken` (seconds) columns. Uploads are limited to 10 MB. The API also applies request rate limits and bounds request body size and Python task output and runtime.

## Project map

```text
.
├── backend/              Express API and Python study tools
├── docs/screenshots/     README screenshots of the app
└── frontend/             React, TypeScript, Vite application
    ├── src/components/   Shared workspace UI
    ├── src/pages/        Landing, dashboard, library and focus views
    └── src/tools/         Study tools
```

## Useful commands

```sh
# From frontend/
npm run dev       # Open local demo at localhost:5173, no login
npm run build     # Create Clerk-gated production build in dist/
npm run preview   # Preview production build; sign-in is required
npm run lint      # Run ESLint
npm run typecheck # Check TypeScript types
```
