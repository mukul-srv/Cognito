---
title: History and Evidence
tags: [cognito, history, evidence]
---

# History and Evidence

## What was inspected

This vault was assembled from the tracked repository at commit `6a11b3d` on `main` (2026-12-02 local client date), including README, development guide, changelog, frontend and backend source, package manifests, CI, Dockerfile, CSV file roles, `.maverloom` state/brief/motion score, and available local responsive QA reports. The Git remote configured in the checkout is `https://github.com/mukul-srv/Cognito.git`.

## Current code takes precedence

`CHANGELOG.md` includes release notes that describe earlier integrations and features—for example Auth0, Together, BART, direct multer history, and older model choices. Current source instead uses Clerk, Groq chat, and Gemini summarization. Read old changelog entries as historical notes, not current setup instructions. Check `backend/index.js`, package manifests, and active frontend source for current behavior.

The README and `docs/development.md` can also diverge in details (notably Docker build context examples and minor default model text). This vault describes the implementation and flags where operators should confirm the exact command/config they use.

## Git history at inspection

The most recent commits visible were a sequence of responsive/UI verification and feature/design commits. `HEAD` was `6a11b3d` (“test: record authenticated preview limitation”), following responsive audit records and the dashboard/library/focus redesign. Exact history can be examined with `git log`; no claim is made here that these commits describe the full product's origin.

## `.maverloom` project archive

`.maverloom/STATE.md` records a late-2026 approved Swiss-index direction, desired site-wide motion and accessibility behavior, feedback, and review rounds. `.maverloom/FINAL-BRIEF.md` scopes the unified Library, Dashboard, popup, and preserved landing composition. `.maverloom/MOTION-SCORE.md` records motion goals and implementation approach. These are design-process records, not runtime configuration.

The archive contains many repeated captures under `qa-*`, `screenshots-*`, and nested library redesign folders. JSON reports are point-in-time local audit output. The notes record that a responsive pass examined Landing, Dashboard, FocusPopup, and all six Library tools at 390px and 320px, with reported no overflow/nested scrolling and no undersized touch targets/unnamed controls in that pass. They also list non-layout audit findings and checks not performed. Individual old reports may include findings later addressed; do not treat one report in isolation as the final state.

Documented remaining checks in `.maverloom/STATE.md` include real-device frame rate/touch, broader browser coverage, screen-reader flow, 200% zoom, and dev-server transfer/LCP audit interpretation. The archive's audit scripts and screenshots are evidence, not CI tests.

## What cannot be inferred from the checkout

- The actual production hostnames, deployment topology, environment variables, and live service status.
- Whether provider credentials are valid or which provider account/model access is active.
- Whether current production UI exactly matches the checkout.
- Usage volume, analytics, user count, educational outcomes, product roadmap, or data retention outside this repo.
- Full provenance/license for all external design imagery/fonts or provider datasets beyond what repository metadata says.

## Maintenance protocol

When behavior changes, update the affected vault note and `Code Map` if file responsibilities moved. Record the commit/date that was inspected. Keep historical state clearly labeled. Never copy actual secrets, user study content, or private runtime configuration into the repository vault.
