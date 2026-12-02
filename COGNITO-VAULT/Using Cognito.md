---
title: Using Cognito
tags: [cognito, user-guide]
---

# Using Cognito

## Entry and navigation

Open the deployed site or run the local demo (see [[Development and Deployment]]). The landing page is `/`. In development, the workspace routes open directly. In production, sign in with Clerk before using `/dashboard`, `/library`, or `/focus-popup`.

The dashboard summarizes saved activity and links to tools. Choose **Open workspace** or a tool shortcut to enter the Library. Its left index switches between the six tools without leaving the Library route. The app shell provides navigation between Dashboard and Library and logout in production. On narrow screens, the tool index becomes horizontal and the layout reflows.

## A typical study session

1. Open Dashboard and choose a tool or go to Library.
2. Ask Cognito a question, inspect a performance CSV, or search a subject for lessons.
3. Use a weak-topic result to jump directly to Video Recommender with that topic prefilled.
4. Optionally summarize a YouTube video with available captions and keep the notes in the local library.
5. Start Focus Flow with a task and focus/break lengths. Open its popup for a smaller timer view if useful.
6. Export a JSON backup when moving browser profiles or preserving a copy. Import can merge or replace current saved records.

## AI Brainstorm

Enter a question or instruction and press Enter or Send. Responses support rendered Markdown. The current conversation context submitted to the API is limited to at most 20 messages. A new-chat shortcut clears saved chat messages. Attachments accept JPEG, PNG, WebP, and plain text files. Image uploads require configured Cloudinary credentials in production and are disabled by the local frontend configuration. A `.txt` attachment is read into message text; images are sent as Cloudinary image URLs. The chat composer also shows a voice control, but clicking it only displays a “coming soon” notice.

## File Analyzer

Upload or drop a CSV with columns `Topic`, `Correct`, and `Time_Taken`. `Correct` must be 0 or 1; time is a non-negative number of seconds. The API accepts only `.csv` files up to 10 MB. Results are grouped by topic. A topic is surfaced only when accuracy is below 60% and average response time is above 80 seconds. A result can launch Video Recommender with that topic prefilled. No provider key is needed for this Python analysis.

## Video Recommender

Enter a topic (up to 200 characters). The app compares the query against the bundled `backend/ai.csv` subtopic catalog using TF-IDF and cosine similarity. For up to five matching catalog entries, it asks YouTube Data API for up to three videos each. Results link to YouTube and show title, description, and thumbnail when available. This requires `YOUTUBE_API_KEY` and provider-backed routes to be enabled.

## Video Summarizer

Paste a YouTube watch or short link and submit. Cognito retrieves transcript text (up to 100,000 characters), asks Gemini for a study guide capped by prompt to under 500 words, and optionally fetches the video title from YouTube oEmbed. The video must have transcript/caption text accessible to the transcript library. Notes appear in the saved library and remain in browser storage.

## Focus Flow

Enter a task intention, choose focus and break minutes, then start. The timer supports pause, resume, reset, and phase changes; a completed focus phase is recorded in history. A timestamp-based state stored in local storage lets another open app view (including `/focus-popup`) observe and advance the same timer. Reset stops the timer and restores a configured starting state; clear history removes completed-session records.

## Backup & Restore

Export creates a versioned JSON payload of saved study records. Restore accepts JSON up to 20 MB in the UI and offers **Merge** or **Replace**. Merge deduplicates records using item IDs where available and natural keys for recommendations; replace overwrites the supported collections. The last sync timestamp is local metadata, not a cloud sync indicator. See [[Data and Persistence]] for the payload schema and boundaries.

## Keyboard shortcuts

The Library keyboard handler uses Ctrl+1 through Ctrl+6 to switch tools, Ctrl+N to clear the current chat, and Escape for the supplied mobile drawer close action. These shortcuts are attached while the Library is mounted. Use normal Tab/Enter navigation for controls.

## Data expectations

Data is tied to the browser profile, and production storage is scoped by signed-in user ID in that browser. It does not follow an account to a different browser or device. Export/import is the provided transfer mechanism. Clearing browser site data can remove the saved library; keep an exported backup if that matters.
