# State: Cognito

```yaml
project: Cognito
profile: mukul
brand: none      brand_source: project
motion: 2
ambition: 2      ambition_source: user
size: lean      size_source: project
updated: 2026-12-02
phase: final-build
waiting_on: nothing
repo: .
```

## Current direction
Carry Cognito's approved flat Swiss-index language consistently through every library tool, the dashboard, and focus popup: warm paper, ink rules, red index marks, mono labels, and strong editorial headings. Keep tool content in one SPA with a persistent scrolling tool index, and show the selected tool's identity in an animated information panel on the right. Preserve the approved landing-page composition.

## Locked (their words; carried into every later round)
1. Keep the current design and flat visual treatment ("Now the current design is right. The flat design is fine", 2026-12-01).
2. Add motion across the website, including scroll and button effects ("add some animations, scroll animations, button effects, or visual animations or something throughout our website", 2026-12-01).
3. Show the local result before any push ("before pushing anything, show it to me", 2026-12-01).
4. Add a custom Cognito loader for real Suspense loading, a polished page entrance, and study-themed background motion with small parallax; use crisp vector geometry (book, idea, orbit, notes), keep it behind content, and use faint ink/red/blue tints (2026-12-01).
5. Loader has no artificial delay; page entrance carries the handoff. Respect reduced motion, disable parallax on mobile, avoid hover-only content and new dependencies (2026-12-01).
6. Make the library feel less empty and bland without leaving the established design theme; preserve the scrolling tool list and SPA experience (2026-12-01).
7. Move the selected tool's number, title, description, and saved count from the top into an animated right-side panel across every library section; use the reclaimed height so each tool is easier to see without nested workspace scrolling (2026-12-01).

## Rejected
None.

## Preserved
- Existing Swiss-index layout, palette, typography and flat surfaces.

## Feedback inbox
| # | Said | Date | Status | Proof (shot path) |
|---|---|---|---|---|
| 1 | Keep the current flat design and add site-wide motion; show before push. | 2026-12-01 | Superseded by expanded direction | |
| 2 | Add a custom Cognito loader, page entrance, and faint study-art parallax; keep it reduced-motion and mobile safe. | 2026-12-01 | In progress | |
| 3 | Make the library more attractive and interesting without changing the design theme; keep its scrolling tool list and SPA navigation. | 2026-12-01 | Rejected the first pass; its top masthead and split upload panels missed the requested direction. | |
| 4 | Move each tool's number, title, description, and saved count to an animated right-side panel and use the regained height for the workspace. | 2026-12-01 | Implemented across the SPA tool sections. | `.maverloom/screenshots/library-redesign/shots/final-capture/library-brainstorm-desktop.png` |
| 5 | Redesign the library again using the current design as reference; let critique judge it; skip mockups and implement directly. | 2026-12-02 | Implemented; one critique and correction pass complete. | `.maverloom/screenshots/library-redesign/shots/final-capture/library-brainstorm-desktop.png`, `.maverloom/screenshots/library-redesign/shots/final-capture/library-brainstorm-mobile.png` |
| 6 | "You only applied it for ai branstorm, i want you to apply it to all of them and throughout the website actually" | 2026-12-02 | Implemented across all six library tools, Dashboard, FocusPopup, and shared site styling; mobile flow audited at 390px and 320px. | `.maverloom/qa-expanded-library/`, `.maverloom/qa-expanded-dashboard/`, `.maverloom/qa-expanded-popup/` |

## Decided without asking
- Use Motion 2 (Expressive) for the newly requested loading handoff and authored background field. Keep native scrolling, skip pinned/scrub scenes, do not add a motion dependency, and keep workspace data still.
- Show the loader only while actual lazy route content suspends; do not add a minimum duration or simulated progress.
- Use small SVG study motifs with transform-only parallax on fine-pointer desktop, pausing offscreen and while the page is hidden. Disable drift and parallax for reduced motion and mobile/coarse pointers.

## Calibration
- The owner reopened the library composition while retaining the broader Swiss-index style. Do not treat the previous approval of the flat visual language as a ban on refining library layout or character.

## Open axes
None; motion implementation details are defined in MOTION-SCORE.md.

## Rounds log
| Round | Date | Shown | Reaction (verbatim) | Routed to | Decisions |
|---|---|---|---|---|---|
| approved design | 2026-12-01 | Existing site | "Now the current design is right. The flat design is fine" | motion | Preserve the static design and implement purposeful motion. |
| expanded motion | 2026-12-01 | Existing site | Add loader, polished handoff, and richer faint study-themed parallax art. | motion | Revise score to Motion 2; loader only for genuine Suspense; no artificial delay or new dependency. |

## Critique passes
- Library redesign, 2026-12-02, one lean pass plus recapture. Captured Brainstorm desktop (1440x900) and mobile (390x844) with Maverloom `qa-browser.mjs`; blind critique found the composer below the desktop first view, mobile mode labels splitting inside words, and a narrow greeting column that pushed the primary input out of view. These were corrected; the final phone capture confirms the mode labels and composer fit. Refused collapsing the right information panel because it contradicts Locked #7; refused reducing route navigation because Dashboard/Library navigation and the tool index serve different tasks. The first automated dev-server QA pass surfaced hidden-sidebar and small-target findings, which were addressed in the site-wide responsive pass below. `.library-info-kicker` contrast was corrected. Final shots: `.maverloom/screenshots/library-redesign/shots/final-capture/`.
- Site-wide responsive pass, 2026-12-02. Reflowed Library, Dashboard, and FocusPopup for narrow screens; mobile Library now uses document scrolling, a horizontal tool index, and an inline expandable identity panel. Chat suggestions stack and the composer follows the conversation to prevent overlap. The drawer is absent from mobile layout while closed. Checked Landing, Dashboard, FocusPopup, and all six Library tools at 390px and 320px: no horizontal overflow or nested vertical scrolling; screenshots show controls and copy reflow without overlap or clipping. The Maverloom audit also confirms no undersized touch targets or unnamed controls. Informational index numerals and mono eyebrow labels retain intentional editorial microtype; action labels are 12px or larger. Desktop composition remains intact. QA still reports Vite dev-server transfer/LCP overhead and a monochrome SVG visual check; these are not layout regressions.

## Not checked
- Real-device frame rate and touch response on a physical phone.
- Browser coverage beyond the local desktop preview.
- Screen-reader flow and 200% zoom.
- The local Maver Loom audit still flags Vite dev-server transfer size/LCP and a monochrome SVG as visually empty; these are tooling/reporting findings and no waivers were added. Mobile structural and accessible-name checks pass at 390px and 320px.

## Files
- `frontend/src/` — existing app
- `MOTION-SCORE.md` — approved motion plan

## Skills used
- Maverloom, step 8 — motion direction, reduced-motion and interaction principles.
