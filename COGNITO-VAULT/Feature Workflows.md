---
title: Feature Workflows
tags: [cognito, features]
---

# Feature Workflows

## 1. AI Brainstorm

**UI:** `ChatInterface`, `MessageBubble`. **State:** `messages`, `isTyping` in AppContext. **Service:** `POST /api/chat` → Groq.

The client adds the user message, then submits conversation context as either text messages or a multimodal user message. The server accepts a single `message` or a `messages` array (1–20 messages); roles must be user/assistant. Text is non-empty and at most 22,000 characters per content string. Multimodal parts are user-only, 1–4 parts, with at most three HTTPS Cloudinary images and text parts. The server prepends its study-assistant system prompt. It selects `GROQ_MODEL` for text or `GROQ_VISION_MODEL` if an image is present. The reply is stored locally. Errors become user-facing API errors/toasts; full provider details are logged server-side. The client takes the prior conversation's last 20 non-welcome messages and appends the current message, so a long history can produce 21 submitted messages and be rejected by the server's 20-message limit; this is a current boundary worth checking if changing chat context handling.

Attachments: production images and files use unsigned Cloudinary upload configuration. Plain text file contents are read in the browser. Cloudinary credentials are omitted from dev config. Chat history is browser-local and a Markdown export action is present in the UI.

## 2. Focus Flow

**UI:** `FocusFlow`, `FocusPopup`. **State:** `useFocusTimer`; history in AppContext/localStorage.

Timer state includes phase, running flag, current task, focus and break durations, phase start/end timestamps, remaining seconds, and completion bookkeeping. It uses wall-clock timestamps rather than decrementing a counter as the source of truth; periodic refresh derives remaining time and transitions phases. Storage events keep separate tabs/windows in sync. Focus completion records task and duration; break completion advances to a new focus phase. The popup reads/writes the same namespaced state.

## 3. File Analyzer

**UI:** `FileAnalyzer`. **State:** selected file in component; saved results in AppContext. **Service:** `POST /api/analyze/upload` multipart field `file` → `analyzer_api.py` → `analyzer.py`.

The browser checks/selects a CSV and posts multipart data. Multer accepts one `.csv` file up to 10 MiB into a temporary upload folder. Python uses pandas and requires exact case-sensitive columns `Topic`, `Correct`, and `Time_Taken`. Invalid rows are discarded: topic must be present/nonblank, correctness numeric 0 or 1, time numeric and non-negative. Empty valid datasets are rejected. Per topic, low accuracy means correct/total `< 0.6`; slow means mean time `> 80` seconds. Both conditions must hold to list the weak topic. The browser stores filename, type, size, topics, and timestamp; it does not retain the original uploaded CSV. Analyzer results can route a topic into recommendations.

## 4. Video Recommender

**UI:** `VideoRecommender`. **State:** current recommendations in AppContext; prefilled topic handed from Analyzer. **Service:** `POST /api/recommend` → `recommender_api.py` → `ai.csv` and YouTube Data API.

The backend validates a topic up to 200 characters. Python reads `ai.csv`, discards missing/blank Topic or Subtopic rows, vectorizes catalog subtopics with English stop words, and sorts cosine similarity against the user query. It returns up to five positive-similarity catalog rows; for each row it searches YouTube by subtopic for up to three videos. A row can yield fewer than three or no videos. Results replace the prior recommendation list and are locally persisted.

## 5. Video Summarizer

**UI:** `VideoSummarizer`. **State:** notes in AppContext. **Service:** `POST /api/summarize` → `summarizer_api.py` → YouTube transcript and Gemini.

Frontend accepts supported YouTube watch/short URL formats with an 11-character video ID. Backend validates allowed host and protocol. Python recognizes watch, short, and embed URLs, retrieves accessible transcript entries, concatenates at most 100,000 characters, and asks configured Gemini model to write a study guide under 500 words with key ideas, definitions, and examples. The prompt explicitly treats transcript as source material. It optionally requests title via YouTube oEmbed with a 5-second timeout. Summary, URL, title, and timestamp are persisted locally. Captions may be absent or inaccessible, in which case request fails.

## 6. Backup & Restore

**UI:** `LibrarySync`. **State:** AppContext collections/localStorage.

The versioned JSON backup contains messages, analysis results, recommendations, summaries, and focus sessions with `version` and `exportedAt`. Import supports merge or replace and performs client-side validation/normalization. Merge avoids duplicates by IDs for record-like collections, and recommendation topic/subtopic pair keys; replace replaces all included collections. Backup sync time is metadata stored locally. This is a file workflow, not a cloud sync service.

## Dashboard and landing page

Dashboard derives counts from current saved collections (for example number of chat messages, analyzed topics/results, recommended videos, summaries, and completed focus sessions) and provides tool shortcuts/recent work. Landing page presents product value and calls to action. These pages do not create a separate account data service.
