# Motion score: Cognito      Motion level: 1      Ease family: soft

Persistent element: The red index mark and numbered labels remain still and carry the existing visual identity.
Set-piece: None. The site is a study tool; repeated decoration would compete with reading.

## Tokens
- UI feedback: `--p-duration-fast` (140ms), `--p-ease-out` (cubic-bezier(0.2, 0.8, 0.2, 1)).
- Scroll entrance: `--p-duration-slow` (520ms) to `--p-duration-enter` (700ms); soft ease `--p-ease-soft-enter` (cubic-bezier(0.22, 1, 0.36, 1)).
- Nudge: `--p-distance-nudge` (4px). Keep the existing Cognito colors, type and flat borders.

## Global
- Load: retain the existing brief hero arrival; no preloader or repeated intro.
- Travel: native in-page anchors and existing routes; no route transition system.
- Scroll engine: native. Cursor: none. Ambient: none.

## Per section
| Section | Beat | Entrance | Scroll behaviour | Type | Touch | Ambient | Mobile version | Reduced-motion state | Risk |
|---|---|---|---|---|---|---|---|---|---|
| Landing hero | Arrive at the study promise | Keep the existing short hero entrance | Native scroll | Static | Fast button response | None | Same content; no hover-only effect | No spatial entrance | Low |
| Feature index | Reveal the next part of the index | One-time section reveal as it enters view | Native scroll; never pin or scrub | Body text stays still after entry | Fine-pointer hover may tint a child only | None | No hover movement | Full content visible; no clip or travel | Reveal must never hide content without JS |
| About and close | Land on the workspace invitation | One-time section reveal | Native scroll | Static | CTA press and directional cue | None | Tap feedback; no hover state | Full content visible; no clip or travel | Low |
| Dashboard and library | Operate and read | No entrance choreography | Native scroll; no section reveals | Static | Press feedback, subtle action cue | None | No hover-only motion | Instant state plus color/opacity feedback | Avoid moving useful data |

## Budget
Scenes pinned: 0. WebGL contexts: 0. Added JS: existing `IntersectionObserver` only. Heaviest section: landing feature reveal, using one `clip-path` transition per section.
