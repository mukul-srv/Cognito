# Cognito site-wide Swiss-index design brief

## Composition

One warm paper workspace framed by fine ink rules, red index marks, disciplined mono labels, and bold editorial sans headings. The six library tools share this visual grammar and the persistent SPA tool index, while each tool gets a layout shaped around its actual task. The selected tool stays in the animated right-side identity panel. Dashboard and focus popup use the same grammar at their own scale. Preserve the landing page's approved composition.

## Screens and states

- Library / AI Brainstorm: retain the redesigned conversation desk, keep the composer visible, and preserve chat history, export, clear, mode, and prompt controls.
- Library / Focus Flow: task intention and focus/break durations, start/resume/pause/reset, timer phase/progress, popup action, completed-session history, clear history.
- Library / File Analyzer: CSV drop/browse input, loading/invalid-file states, analysis results and empty guidance.
- Library / Video Recommender: topic search, suggestions, loading/error/empty states, recommendation results and video links.
- Library / Video Summarizer: YouTube URL, submit/loading/error states, summary results and key concepts.
- Library / Backup & Restore: vault counts, export action, import file, merge/replace selection, validation/errors, last backup activity.
- Dashboard: overview hero, workspace map, study metrics, tool shortcuts, recent saved work.
- Focus popup: compact focus/break timer, task, durations, resume/pause/reset, close.
- Landing page: retain the approved layout and content; only align shared site-wide primitives where needed without moving its composition.

## Layout and behaviour

- Preserve SPA tool selection, the scrollable tool index, and the right identity panel across all six tools.
- Keep task controls and empty guidance legible without forcing a nested workspace scroll; let long result/history content scroll where the task requires it.
- On narrow screens, recompose layouts, preserve horizontal tool navigation, keep critical actions reachable, and prevent labels or content from clipping or wrapping inside words.
- Reuse the existing palette, typography, icons, functional data, and dependencies. Do not invent product claims or sample results. Respect reduced motion and keyboard focus.

## Scope and verification

Implement directly in the real app; no mockups. Avoid auth, API, and business-logic changes. Inspect representative tool states in the browser, then verify all routes at desktop and phone widths and run typecheck, lint, build, and the available UI QA. Report remaining findings honestly.
