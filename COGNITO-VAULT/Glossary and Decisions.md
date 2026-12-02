---
title: Glossary and Decisions
tags: [cognito, glossary, decisions]
---

# Glossary and Decisions

## Glossary

| Term | Meaning in Cognito |
|---|---|
| Brainstorm | The AI conversation tool, named `brainstorm` in `ToolType` |
| Library | Main single-page tool workspace, not a remote library service |
| Focus Flow | Focus/break timer and completed-session history |
| Weak topic | Analyzer topic with accuracy below 60% and average response time above 80 seconds |
| Provider-backed route | Chat, recommendations, and summarization, which call external services |
| Demo mode | Vite development mode; opens workspace without Clerk |
| Production auth | Clerk verification enabled when `NODE_ENV=production` or `VERCEL=1` on backend |
| Namespace | Suffix on localStorage keys to scope production browser records to Clerk user ID |
| Local library | Browser-held study records; not synced with backend |
| Catalog | `backend/ai.csv`, the recommender's Topic/Subtopic matching dataset |

## Decisions reflected in the code

### Keep learner records browser-local

Saved study records are managed in `AppContext` and localStorage, with an explicit JSON transfer workflow. Consequence: simple stateless server and offline-ish continuity in the same browser, but no automatic cross-device sync.

### Separate open demo from deployed auth

The local Vite experience is intentionally open; production builds require Clerk and the backend requires authenticated API calls. Consequence: demo UX can be explored without identity setup, but local provider access remains opt-in and production environment detection must be correct.

### Python worker scripts behind Express

Express handles HTTP/auth/limits; Python libraries handle CSV, similarity, transcripts, and AI client integration. Consequence: deployments need both runtimes and bounded subprocess execution.

### Local storage for cross-window timer sharing

The active timer uses timestamps plus localStorage events, allowing the dedicated focus popup and regular workspace to observe shared state without a server timer.

### Keep UI motion dependency-free and reduced-motion aware

The design notes call for native scrolling and lightweight CSS/SVG/observer-based effects, with parallax/drift disabled on mobile and under reduced motion. Implementation is maintained in CSS and small components rather than a separate animation runtime.

## Vocabulary warning

“Sync” in the tool name means exporting/restoring a backup file in the current implementation. It does not mean remote or automatic synchronization.
