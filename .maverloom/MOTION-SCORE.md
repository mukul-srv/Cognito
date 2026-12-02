# Motion score: Cognito      Motion level: 2      Ease family: soft

Persistent element: A thin red orbit line travels around the open-book loader mark; its geometry reappears as the study motifs in the page field.
Set-piece: On a real lazy-route suspension, a crisp book mark holds the Cognito identity while the route loads. When the page is ready, a fast ink-colored paper wipe recedes to reveal it over the same quiet study field. The wipe is a separate overlay, so it never clips observed content. No timer holds the visitor.
Feeling curve: Landing — focused and editorial, with the approved one-time feature reveals. Workspace — calm and useful, with only small interface feedback while the study marks remain faint at the edges.
Peak: The selected tool's study-index panel arrives from the right as the tool changes, making the new workspace context clear while preserving the reading surface.
Stack: React Suspense and route-level lazy imports, CSS animation, inline SVG geometry, IntersectionObserver, and one rAF-throttled scroll listener. No new dependency.

## Tokens
- Feedback: `--motion-feedback-duration` (140ms), `--motion-feedback-ease` (cubic-bezier(0.2, 0.8, 0.2, 1)).
- Page entrance: 360ms, `--motion-enter-ease` (cubic-bezier(0.22, 1, 0.36, 1)), a clip-path wipe on a separate overlay with a thin red leading rule.
- Tool information panel: 260ms, transform and opacity, entering 16px from the right when the selected SPA tool changes; compact-screen details use the same entrance in a right drawer.
- Scroll reveal: `--motion-reveal-duration` (600ms), one-time clip reveal; visible by default with no JS and under reduced motion.
- Parallax and drift: four crisp SVG study marks, ±18px maximum scroll displacement, per-mark depth 0.01–0.018, plus a 2px eight-second drift; transform only and paused offscreen/hidden.
- Palette, typography, layout, and flat borders stay as approved.

## Global
- Load: show the custom loader only while an actual lazy route suspends. No artificial delay, minimum display time, or preloader on ordinary visits. When the route resolves, a separate overlay performs a 360ms ink wipe across the ready page.
- Travel: preserve native route behavior; the new page entrance is the only handoff.
- Scroll: retain native scrolling and the existing one-time landing section reveals. Four low-opacity book, idea, orbit, and notes marks drift by 2px and shift slightly with scroll on fine-pointer desktop only. Use one passive listener and one pending animation frame; observe each mark and pause drift/parallax offscreen and while the document is hidden.
- Ambient: no idle loop. The loader orbit moves only while the real fallback is mounted.
- Cursor: none.

## Per section
| Section | Beat | Entrance | Scroll behaviour | Type | Touch | Ambient | Mobile version | Reduced-motion state | Risk |
|---|---|---|---|---|---|---|---|---|---|
| Suspense fallback | Confirm a route is genuinely loading | Custom book mark and red orbit; only while lazy content is pending | None | Static Cognito wordmark | No interaction | Orbit loop ends when fallback unmounts | Same compact loader | Static book mark and label | Must not add delay or fake progress |
| Landing hero | Arrive at the study promise | Existing hero arrival behind the route ink wipe | Native scroll | Static | Existing button press feedback | Faint authored study geometry behind content | Same layout; no parallax or drift | No spatial entrance; wipe and hero travel removed | Avoid stacking a long intro |
| Feature index and about | Read the next parts of the index | Existing one-time section reveal | Native scroll; never pin or scrub | Body text remains still after entry | Fine-pointer hover may tint a child only | Faint book/idea/orbit/notes marks, transform-only parallax | Static motifs; no parallax | Content fully visible; no clip or travel; static motifs | Keep contrast and avoid text overlap |
| Dashboard, library, focus | Operate and read | Short page opacity handoff on route mount | Native scroll; library tool index stays available while workspace content scrolls | Workspace data stays still | Existing press and action cues | Same faint marks behind available open space | Static motifs; no parallax | No spatial motion; meaningful state feedback remains | Keep useful workspace height and preserve fixed content controls |

## Budget
Scenes pinned: 0. WebGL contexts: 0. New packages: 0. Runtime: one observer, one passive scroll listener, one outstanding rAF at most; listener and parallax omitted for mobile/coarse pointers and reduced motion. No canvas. Added authored vector geometry: four background marks and one loader book. Heaviest effect: four transform updates per visible frame, bounded to the small marks.
