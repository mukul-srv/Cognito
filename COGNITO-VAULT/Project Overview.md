---
title: Project Overview
tags: [cognito, product]
---

# Project Overview

## What Cognito is

Cognito is a student-oriented web study desk. It combines a study assistant, a focus timer, a performance CSV analyzer, video lesson discovery, video summaries, and a portable local study library. Its product framing is a calmer, Swiss Index-inspired workspace for asking questions, finding knowledge gaps, discovering lessons, and keeping study work together.

## What it is used for

Learners can ask for explanations, work through concepts, identify topics that may need practice from question-performance data, find YouTube lessons related to catalog topics, turn a captioned YouTube video into revision notes, time focus/break sessions, and back up or restore the browser-held library.

The app is an aid to study organization and revision. The code does not establish that its suggestions are pedagogically validated, that AI output is guaranteed correct, or that it tracks grades or progress on a server.

## What it does not currently do

- It does not provide server-side account data synchronization. The browser is the source of saved chat, analysis results, recommendations, summaries, and focus history.
- It does not provide a configured production URL or name a hosting provider in the repository.
- It does not persist user library data in a backend database.
- The optional voice input affordance reports that voice input is coming soon; it is not an implemented voice workflow.
- It does not fetch general web search results for chat; chat is passed to the configured Groq model.
- It does not guarantee a transcript exists for every YouTube video. Summarization depends on accessible transcript text.

## People and operating modes

### Local UX demo

`npm run dev` runs Vite at `http://localhost:5173`. The frontend defines `DEMO_MODE` as Vite development mode, so routes are open and Clerk is not initialized. The demo can exercise the interface and local CSV analysis. Chat, recommendations, and summarization call the local API but that API rejects provider-backed work by default. Set `COGNITO_ENABLE_LOCAL_AI=true` in the backend environment to opt into those provider calls; API keys are also required.

### Production web app

Production frontend builds require a Clerk publishable key and API base URL. Clerk signs in the user, the frontend obtains a session token for API requests, and the backend verifies it on `/api/*`. Saved app data is still stored in the browser, under keys scoped by Clerk user ID. Deploy frontend and API separately or together behind compatible routing, and configure exact frontend CORS origins.

## Core product model

The dashboard gives an overview and shortcuts. The Library is one single-page workspace with a persistent six-tool index. Focus Flow can also be opened in a compact `/focus-popup` route; both views share timer state. The tool identity and selected section frame the current task. The landing page explains the study workspace and leads into it.

## Product principles visible in the repository

- Keep small study workflows together in one workspace.
- Make focused work visually calm using warm paper, dark ink, red index markers, fine rules, compact mono labels, and editorial headings.
- Preserve learners' local library across reloads and give them explicit JSON export and import controls.
- Provide a no-login local exploration path while requiring authentication for production API actions.
- Treat mobile layout and reduced-motion behavior as part of the design.

## Limits of this description

This is derived from the current repository, README, development guide, checked-in design state, and visible source. It is not a claim about untracked production infrastructure, actual deployed configuration, user analytics, or external provider account settings.
