---
title: Code Map
tags: [cognito, code-map]
---

# Code Map

## Repository root

| Path | Responsibility |
|---|---|
| `README.md` | Product summary, local demo, setup, production configuration, API overview, project map |
| `CHANGELOG.md` | Release notes; contains older technology and behavior descriptions, so distinguish history from current source |
| `cognito_banner.png` | Main repository banner asset |
| `.gitignore` | Excludes secrets, dependencies, generated builds, upload content, Python cache, and local design scratch paths |
| `.github/workflows/ci.yml` | Frontend/backend quality and dependency checks |
| `docs/development.md` | Concise setup, production runtime, Docker and CI notes |
| `docs/screenshots/*.png` | README captures: landing, dashboard, and study workspace |
| `.maverloom/` | Project/design state, motion score, responsive screenshots, and QA report archive; see [[History and Evidence]] |
| `.claude/agents/` | Role prompts for design/research/QA workflows; development tooling, not runtime app code |

## Frontend

### App shell and configuration

| Path | Responsibility |
|---|---|
| `frontend/src/main.tsx` | React root, StrictMode, development/production Clerk boot, `ApiAuthProvider` |
| `frontend/src/App.tsx` | Router, lazy routes, shared providers, Suspense loader, global motif layer |
| `frontend/src/config.ts` | API base URL and production-only Cloudinary configuration |
| `frontend/src/config/auth.ts` | `DEMO_MODE = import.meta.env.DEV` |
| `frontend/src/auth/ApiAuthContext.tsx` | Clerk API token helper and local data namespace |
| `frontend/src/index.css` | Tailwind entry and main styles, theme tokens, responsive and motion rules |
| `frontend/index.html` | HTML document shell/metadata mount point |
| `frontend/vite.config.ts` | Vite and React plugin configuration |
| `frontend/tailwind.config.js`, `postcss.config.js` | CSS build configuration |
| `frontend/src/vite-env.d.ts`, `tsconfig*.json` | Vite type environment and TypeScript configurations |
| `frontend/eslint.config.js` | ESLint configuration |
| `frontend/vercel.json` | Vercel SPA/deployment routing configuration, if used |
| `frontend/public/favicon.svg` | Static favicon |

### Routes and shared UI

| Path | Responsibility |
|---|---|
| `pages/LandingPage.tsx` | Public landing page |
| `pages/Dashboard.tsx` | Overview metrics and shortcuts computed from local library |
| `pages/Library.tsx` | Main study workspace layout, tool index and responsive navigation |
| `pages/FocusPopup.tsx` | Compact timer page sharing focus state |
| `components/Sidebar.tsx` | Tool selector/navigation |
| `components/MainContent.tsx` | Selects/renders current tool |
| `components/WorkspaceSwitcher.tsx` | Dashboard/library navigation |
| `components/AppShellHeader.tsx` | Workspace header and production sign-out |
| `components/ProtectedRoute.tsx` | SignedIn/SignedOut redirect wrapper (current App uses authenticated layout directly) |
| `components/StudyMotifLayer.tsx` | Background study motif geometry/parallax |
| `components/ScrollReveal.tsx` | IntersectionObserver-based reveal behavior |
| `components/CognitoLoader.tsx` | Suspense loading indicator |
| `components/KeyboardShortcuts.tsx` | Ctrl+number tool switch, Ctrl+N, Escape handler |
| `components/Toast.tsx`, `context/ToastContext.tsx` | Transient feedback UI/context |
| `components/MessageBubble.tsx` | Chat message and Markdown rendering |

### Feature components and state

| Path | Responsibility |
|---|---|
| `components/ChatInterface.tsx` | Chat flow, conversation context, attachment handling, API request, export |
| `components/FileAnalyzer.tsx` | CSV selection/upload, API response, topic handoff |
| `components/VideoRecommender.tsx` | Topic matching API request and video results |
| `components/VideoSummarizer.tsx` | YouTube URL validation, summary API call, saved notes |
| `components/FocusFlow.tsx` | Main focus timer controls/history |
| `components/LibrarySync.tsx` | Local backup JSON export/import and merge/replace |
| `context/AppContext.tsx` | Persisted collections and cross-tool state |
| `hooks/useFocusTimer.ts` | Timestamp-driven shared local focus timer state |
| `types/index.ts` | Tool enum and entity/backup TypeScript interfaces |
| `data/studyTools.ts` | Six-tool labels, numbers, descriptions and icons |
| `utils/cloudinary.ts` | Unsigned Cloudinary upload helper |

## Backend

| Path | Responsibility |
|---|---|
| `backend/index.js` | Express server, Clerk/CORS/rate limits, validation, API routes, Python orchestration, cleanup/shutdown |
| `backend/analyzer.py` | Pandas CSV validation and weak/slow topic calculation |
| `backend/analyzer_api.py` | Analyzer CLI adapter that emits JSON |
| `backend/recommender_api.py` | TF-IDF catalog matching and YouTube search |
| `backend/summarizer_api.py` | URL/video ID parsing, transcript collection, Gemini prompt and optional title lookup |
| `backend/requirements.txt` | Python dependencies |
| `backend/package.json`, `package-lock.json` | Node server dependencies and scripts |
| `backend/Dockerfile` | Node/Python runtime image, Python virtualenv, non-root service |
| `backend/uploads/.gitkeep` | Placeholder directory; runtime multer path uses OS temp directory instead |

## Bundled data and visual evidence

See [[Data Catalogs and Assets]] for `backend/*.csv`, README screenshots, and QA captures. `.maverloom` files are historical/design evidence, not frontend runtime dependencies.
