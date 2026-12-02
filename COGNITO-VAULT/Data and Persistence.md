---
title: Data and Persistence
tags: [cognito, data]
---

# Data and Persistence

## Storage model

Cognito has no application database in this repository. Browser localStorage is the durable store for study records. `AppContext` reads defensively, validates array entries, restores timestamp fields as Dates, writes JSON, and logs warnings rather than crashing if stored JSON is invalid or a write fails.

In Vite development the namespace is `demo` and keys are unscoped. In production, Clerk user ID is appended to each context key as `:<userId>`, so the same browser can hold distinct local data for accounts. This is client-side separation only; it is not encryption or server-side storage. Clearing browser data removes it. Different browser profiles/devices have separate data.

## Saved entities

| Entity | Fields | Source / use |
|---|---|---|
| Message | `id`, `content`, `role`, `timestamp`, optional `attachment` (`url`, `type`, `name`, optional `textContent`) | Chat transcript and display |
| AnalysisResult | `id`, `fileName`, `fileType`, `fileSize`, `analysisData[]`, `timestamp` | Analyzer history; stores weak topic names, not CSV rows |
| VideoRecommendation | `topic`, `subtopic`, `videos[]` | Catalog match plus YouTube results |
| VideoItem | `title`, `url`, `thumbnail`, `description` | Recommendation card |
| VideoSummary | `id`, `videoUrl`, optional `videoTitle`, `summary`, `timestamp` | Saved lecture notes |
| FocusSession | `id`, `task`, `focusMinutes`, `breakMinutes`, `completedAt` | Completed focus history |
| FocusTimerState | phase/running/task/durations, timestamps, remaining time, transition marker | Shared active timer snapshot; stored by `useFocusTimer` |

`activeTool`, typing state, prefilled topic, and transient loading/error state are runtime UI state rather than durable study records.

## Context storage keys

Current `AppContext` keys are `cognito_messages`, `cognito_analysisResults`, `cognito_videoRecommendations`, `cognito_videoSummaries`, `cognito_focusSessions`, and `cognito_lastLibrarySyncAt`; production appends user namespace. Timer key is `cognito_focus_timer_state_v1` and follows the same namespace convention. The literal constants are defined in `frontend/src/context/AppContext.tsx` and `frontend/src/hooks/useFocusTimer.ts`; inspect them before building integrations that depend on key names.

## Backup format

`LibraryBackupPayload` has:

```json
{
  "version": 1,
  "exportedAt": "ISO timestamp",
  "data": {
    "messages": [],
    "analysisResults": [],
    "videoRecommendations": [],
    "videoSummaries": [],
    "focusSessions": []
  }
}
```

Backup excludes the active Focus Timer snapshot and `lastLibrarySyncAt`. Imported Dates are normalized into Date objects after JSON parsing. Merge uses entity IDs and a topic/subtopic key for recommendation rows to avoid duplicates. The UI caps imports at 20 MB.

## Data lifecycle by feature

- Chat: conversation messages persist; Clear/new chat removes chat history. Export to Markdown is available.
- Analyzer: original CSV is temporary API input and deleted after Python finishes; only the result metadata and weak topic labels are stored in browser.
- Recommendations: recommendation arrays are stored locally; YouTube links and thumbnail URLs are external references.
- Summaries: summary text and source video URL/title are stored locally; source transcript is not retained as a separate field.
- Focus: active timer snapshot and completed session history are separate local data.
- Backup: explicit export/download and import/upload by the browser; no remote copy.

## Date and serialization behavior

JSON turns Date objects into strings. `AppContext` validates dates and reconstructs them on load. Invalid records are filtered rather than trusted. Storage writes are wrapped in try/catch, so quota or browser storage errors can leave latest state only in memory until refresh.
