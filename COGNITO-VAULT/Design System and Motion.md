---
title: Design System and Motion
tags: [cognito, design, motion]
---

# Design System and Motion

## Visual language

The checked-in design direction is a Swiss Index-inspired study desk: warm paper backgrounds, fine ink rules, red index marks, mono labels, and editorial sans headings. The app uses flat surfaces rather than layered glass panels. Typography, palette, separators, and compact reference-like indexing make tools feel like parts of one study desk.

The main app styling is in `frontend/src/index.css`, with Tailwind utility styles in components. `StudyMotifLayer` supplies faint book/idea/orbit/notes marks. The landing, Dashboard, Library, and FocusPopup share visual primitives. Library contains six tool workspaces under persistent navigation and an identity panel; mobile reflows tool navigation horizontally and uses inline identity details.

## Motion design in current project notes

`.maverloom/MOTION-SCORE.md` records the intended Motion 2 (Expressive) plan:

- Custom book loader only while a real lazy route is suspended; no artificial delay.
- A short page entrance after route resolution.
- One-time landing reveals using IntersectionObserver.
- Faint SVG study motifs with limited transform parallax on fine-pointer desktop.
- No parallax/drift for mobile/coarse pointers or reduced-motion preferences.
- Native document scrolling; no pinned/scrub scenes or idle animation loops.
- Reduced-motion makes content visible without spatial travel.
- No new motion dependency; CSS, React, inline SVG, IntersectionObserver, and one throttled scroll listener are used.

Treat this file as a design intent/evidence note and `frontend/src/index.css`, `StudyMotifLayer.tsx`, `ScrollReveal.tsx`, and `CognitoLoader.tsx` as current implementation. The exact live timings should be rechecked in code when changing motion.

## Accessibility and responsive interaction

Project notes call for ARIA labels, keyboard-operable controls, visible focus, reduced-motion support, no hover-only essential content, and narrow-screen reflow. The `.maverloom` archive records a responsive review at 390px and 320px in late 2026, with findings and remaining checks in [[History and Evidence]]. That review is a dated local audit, not a substitute for assistive-technology testing across browsers.

## Preserve when changing UI

- Keep learner tasks and actions visible without unnecessary nested scroll regions.
- Keep the Library's tool index available as the selected task changes.
- Do not let long user text, labels, or results clip at small widths.
- Avoid introducing motion where it distracts from reading study data.
- Respect reduced motion and keep core information visible if animations do not run.
