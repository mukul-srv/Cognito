# Cognito

Cognito is a browser based study workspace. It combines an AI chat tutor, CSV performance analysis, YouTube recommendations and summaries, a focus timer, and a local study library. The frontend is a React 18 and TypeScript app built with Vite. The API is an Express service that calls Groq and runs Python tools for data analysis and YouTube features.

## Features

- **Study chat:** sends recent conversation messages to Groq. Optional chat attachments are uploaded directly to Cloudinary when upload settings are configured.
- **Performance analysis:** accepts CSV files with `Topic`, `Correct` (`0` or `1`), and `Time_Taken` (seconds) columns. A topic is flagged when its accuracy is below 60% and its average response time is over 80 seconds.
- **Video recommendations:** ranks the bundled `backend/ai.csv` topic catalog with TF-IDF, then searches YouTube for matching subtopics.
- **Video summaries:** fetches a YouTube transcript and asks Gemini to produce a study summary. Videos must have an available transcript.
- **Focus timer and library:** stores chat history and study data in browser local storage. The library can export and restore a backup.

The current app does not require a sign-in. Browser storage is local to that browser profile and is not synced between devices. Do not treat it as a multi-user service.

## Requirements

- Node.js 18 or newer
- Python 3.9 or newer
- API keys for the features you plan to use: Groq for chat, YouTube Data API for recommendations, and Google Gemini for summaries

## Local setup

Install frontend dependencies:

```sh
cd frontend
npm ci
```

Install backend dependencies:

```sh
cd ../backend
npm ci
python -m pip install -r requirements.txt
```

Create `backend/.env`:

```dotenv
GROQ_API_KEY=...
YOUTUBE_API_KEY=...
GOOGLE_API_KEY=...
# Optional configuration
PORT=3030
CORS_ORIGINS=http://localhost:5173,http://localhost:4173
GROQ_MODEL=llama-3.3-70b-versatile
GEMINI_MODEL=models/gemini-flash-latest
# Set this if Python is not available as `python` (or `python3` on Unix)
# PYTHON_BIN=C:\Python312\python.exe
```

Create `frontend/.env` when using the frontend against a remote API or enabling chat attachments:

```dotenv
VITE_API_BASE_URL=http://localhost:3030
VITE_CLOUDINARY_CLOUD_NAME=...
VITE_CLOUDINARY_UPLOAD_PRESET=...
```

Start the backend and frontend in separate terminals:

```sh
# Terminal 1
cd backend
npm start

# Terminal 2
cd frontend
npm run dev
```

Open `http://localhost:5173`. `GET /health` returns the API health status.

## API

| Method and path | Purpose |
| --- | --- |
| `POST /api/chat` | Chat using `{ "message": "..." }` or `{ "messages": [{ "role": "user", "content": "..." }] }` |
| `POST /api/analyze/upload` | Analyze one CSV multipart upload using the `file` field |
| `POST /api/recommend` | Recommend videos using `{ "topic": "..." }` |
| `POST /api/summarize` | Summarize using `{ "videoUrl": "https://www.youtube.com/watch?v=..." }` |

The API applies request rate limits, limits uploads to 10 MB, limits JSON bodies to 2 MB, and bounds Python task time and output. Set `CORS_ORIGINS` to the comma separated list of trusted frontend origins for deployment.
