---
title: Cognito Knowledge Base
aliases: [Cognito Vault, Project Home]
tags: [cognito, index]
updated: 2026-12-02
---

# Cognito — Project Knowledge Base

> A repository-grounded guide to what Cognito is, how a learner uses it, how it works, and how to develop and deploy it.

## Start here

- [[Project Overview]] — purpose, users, product scope, boundaries, and terminology.
- [[Using Cognito]] — learner workflows and how the tools fit together.
- [[System Architecture]] — frontend, API, provider, persistence, and deployment relationships.
- [[Feature Workflows]] — behavior of each of the six study tools.
- [[Data and Persistence]] — records, local storage, account namespaces, import/export, and data boundaries.
- [[API Reference]] — routes, inputs, outputs, limits, authentication, and errors.
- [[Security and Privacy]] — trust boundaries, validation, data handling, and known limitations.
- [[Development and Deployment]] — setup, environment variables, run commands, Docker, and hosting.
- [[Code Map]] — important files and what each is responsible for.
- [[Design System and Motion]] — visual language, responsive interaction, and motion rules.
- [[Data Catalogs and Assets]] — bundled CSVs, images, and their roles.
- [[History and Evidence]] — release history, checked-in design archive, QA evidence, and confidence boundaries.
- [[Glossary and Decisions]] — terms, conventions, and architectural decisions.

## At a glance

| | Cognito |
|---|---|
| Product | A browser-based study workspace with an AI study assistant and practical study tools |
| Frontend | React 18, TypeScript 5, Vite 6, React Router |
| Backend | Express 5 on Node.js; Python 3 tools for CSV analysis and video processing |
| Main tools | AI Brainstorm, Focus Flow, File Analyzer, Video Recommender, Video Summarizer, Backup & Restore |
| Persistence | Browser local storage, namespaced per Clerk user in production; JSON file for backup/restore |
| Local experience | Open Vite UX demo; no sign-in. Provider AI/video calls are disabled unless explicitly opted in on local API |
| Production | Clerk sign-in and authenticated API; separate frontend and backend origins are configured by deployer |
| Repository | `mukul-srv/Cognito`, branch `main` at the time inspected |

## Source of truth

Current code and checked-in project docs were inspected on 2026-12-02. Where the older `CHANGELOG.md` or `.maverloom` design notes describe an earlier implementation, the notes here distinguish that history from current source. See [[History and Evidence]] for what was inspected and what remains unknown.
