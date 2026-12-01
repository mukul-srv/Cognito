# State: Cognito

```yaml
project: Cognito
profile: mukul
brand: none      brand_source: project
motion: 2
ambition: 2      ambition_source: user
size: lean      size_source: project
updated: 2026-12-01
phase: motion
waiting_on: nothing
repo: .
```

## Current direction
Keep Cognito's approved flat Swiss-index interface and add a custom loading handoff plus faint, authored study geometry with desktop-only parallax. The user's latest direction supersedes the earlier Motion 1 restraint for these specific additions.

## Locked (their words; carried into every later round)
1. Keep the current design and flat visual treatment ("Now the current design is right. The flat design is fine", 2026-12-01).
2. Add motion across the website, including scroll and button effects ("add some animations, scroll animations, button effects, or visual animations or something throughout our website", 2026-12-01).
3. Show the local result before any push ("before pushing anything, show it to me", 2026-12-01).
4. Add a custom Cognito loader for real Suspense loading, a polished page entrance, and study-themed background motion with small parallax; use crisp vector geometry (book, idea, orbit, notes), keep it behind content, and use faint ink/red/blue tints (2026-12-01).
5. Loader has no artificial delay; page entrance carries the handoff. Respect reduced motion, disable parallax on mobile, avoid hover-only content and new dependencies (2026-12-01).

## Rejected
None.

## Preserved
- Existing Swiss-index layout, palette, typography and flat surfaces.

## Feedback inbox
| # | Said | Date | Status | Proof (shot path) |
|---|---|---|---|---|
| 1 | Keep the current flat design and add site-wide motion; show before push. | 2026-12-01 | Superseded by expanded direction | |
| 2 | Add a custom Cognito loader, page entrance, and faint study-art parallax; keep it reduced-motion and mobile safe. | 2026-12-01 | In progress | |

## Decided without asking
- Use Motion 2 (Expressive) for the newly requested loading handoff and authored background field. Keep native scrolling, skip pinned/scrub scenes, do not add a motion dependency, and keep workspace data still.
- Show the loader only while actual lazy route content suspends; do not add a minimum duration or simulated progress.
- Use small SVG study motifs with transform-only parallax on fine-pointer desktop, pausing offscreen and while the page is hidden. Disable drift and parallax for reduced motion and mobile/coarse pointers.

## Calibration
- Current visual direction is approved; motion is the only design axis in scope.

## Open axes
None; motion implementation details are defined in MOTION-SCORE.md.

## Rounds log
| Round | Date | Shown | Reaction (verbatim) | Routed to | Decisions |
|---|---|---|---|---|---|
| approved design | 2026-12-01 | Existing site | "Now the current design is right. The flat design is fine" | motion | Preserve the static design and implement purposeful motion. |
| expanded motion | 2026-12-01 | Existing site | Add loader, polished handoff, and richer faint study-themed parallax art. | motion | Revise score to Motion 2; loader only for genuine Suspense; no artificial delay or new dependency. |

## Critique passes
None.

## Not checked
- Real-device frame rate and touch response on a physical phone.
- Browser coverage beyond the local desktop preview.

## Files
- `frontend/src/` — existing app
- `MOTION-SCORE.md` — approved motion plan

## Skills used
- Maverloom, step 8 — motion direction, reduced-motion and interaction principles.
