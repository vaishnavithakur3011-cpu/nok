# Project memory

## Product intent & audience

- Romantic personal website; landing page at `/` is a sprite-animation love-letter intro leading to `/story`.
- Audience is a single recipient (site named "Vaishu's Heart"); intimate, tap-driven experience: peek → tap → walk → heart-cart button → `/story` → clip → `/memory-2`.
- Strictly frontend-only (Vite + React + Tailwind + framer-motion); no backend. No 3D; no sound in clips.
- `/story` flow implemented as auto-advancing state machine: text1 → text2 → sparkles → 4s sprite-sheet clip (boy and girl on stairs) → ended → Next ♡ → `/memory-2` placeholder.

## Brand personality & voice

- Playful, shy, affectionate: lowercase, minimal copy, heart-suffixed ("Next memory coming soon ♡").
- "Fredoka" rounded font throughout.

## Visual design & UX direction

- Landing: full-screen 100dvh, no scroll; soft pink pastel gradient (#ffe4ee → #ffc9dc) with drifting blurred circles; cartoon girl sprite scenes; pink radial-wipe navigation. Frozen — never modify.
- `/story` state machine (auto-advance, taps during text stages are harmless):
  - Text stages: existing glass card, soft pink gradient background; TEXT_1 "I love you…" (with small pulsing ♡) then TEXT_2, fade+rise in/out; tiny "back" link to `/` visible only during text stages.
  - Sparkles: ~60 (30 under 768px) golden-white/pink four-point stars, twinkle + upward drift, ending in gentle bright flash; transform/opacity only; reduced-motion → crossfade.
  - Clip (FramePlayer): canvas, fixed inset-0 100dvh/100vw, canvas sized to displayed rect × devicePixelRatio (cap 2). 64 frames across 4 sheets (2560×1440, 4×4 grid of 640×360), 16 fps, driven by ONE rAF loop using elapsed time; plays once, holds last frame. Landscape/wide: COVER centered; portrait: CONTAIN full-width with pink gradient bars. Sheets preloaded/decoded with `new Image()` during text stages; "loading ♡" pulse if not ready; load failure → skip to Next button. ~600ms crossfade from sparkles.
  - Ended: last frame held; after 500ms "Next ♡" pink gradient pill fades in at bottom center (white bold Fredoka, glow pulse, min 56×160px, safe-area-inset-bottom) → soft pink wipe → `/memory-2`. Next button behavior unchanged; heart card is not clickable.
  - Heart note card (ended stage, new): inline SVG heart path (rounded, wider than tall), glassy gradient #fff5f8 → #ffd9e6, stroke #f7a8c4, soft pink drop shadow. Width min(88vw, 360px) phone / 380px desktop, height-clamped by vh for short landscape screens. Inner text box ~20–80% width / 22–68% height of heart; centered rose (#a8415f) Fredoka text, line-height 1.35, auto-fit via ResizeObserver shrinking from clamp(12px, 3.4vw, 16px) in 0.5px steps (min 10.5px). Entrance: ~600ms spring pop (scale 0.6→1) then text fade; afterwards gentle ±4px 4s float + 3–4 tiny pink hearts drifting up occasionally; reduced-motion → simple fade. Translucent pink scrim rgba(255,228,238,0.35) fades in 500ms over the clip (no blur). Positioned above Next button, never overlapping or cut off on 360×640 or 1440×800.
  - `/memory-2` placeholder: full-screen soft pink, centered "Next memory coming soon ♡" + "back" link to `/story`; router-registered.
- Quality bar: no scroll/bounce (overflow hidden, 100dvh), 60fps on mid-range phones, rAF cleanup on unmount, no TS/console errors; direct `/story` load starts at TEXT 1.
- Accessibility/perf: ≥56px touch targets, transform/opacity animations only, prefers-reduced-motion respected, silent preload.

## Decisions, constraints & rationale

- `src/components/story/config.ts` centralizes copy/timings/config: TEXT_1, TEXT_2, TEXT_1_MS (2600), TEXT_2_MS (3200), SPARKLE_MS (1800), CLIP { sheets `/story/memory_1_1..4.webp`, cols 4, rows 4, frameW 640, frameH 360, framesPerSheet 16, totalFrames 64, fps 16 }, NEXT_ROUTE ("/memory-2"), NEXT_LABEL ("Next ♡"), COLORS, plus new HEART_NOTE_TEXT (staircase message, verbatim lowercase with "..." — user demands exact wording), HEART_CARD_WIDTH { phone, desktop }, HEART_CARD_POSITION { portrait: { bottom: "22%" }, landscape: { bottom: "20%" } }.
- Story files: `src/pages/Story.tsx` (state machine), `src/components/story/{config.ts, SparkleBurst.tsx, FramePlayer.tsx, HeartNote.tsx (new, ended-stage heart card)}; `src/pages/Memory2.tsx` at `/memory-2`.
- Clip delivered as 4 static sprite sheets (canvas flipbook), confirmed by user; sheets in `public/story/`.
- Landing page (`Index.tsx`, `SpriteGirl.tsx`, its `config.ts`) is frozen — user explicitly said not to touch it.
- One rAF loop writing to DOM refs (no per-frame React state) for canvas playback; landing also uses single-rAF pattern.
- framer-motion transition delays must be numeric (string delay throws).
- `.bolt/prompt` global instructions (beautiful non-cookie-cutter design, JSX/Tailwind/Lucide defaults, `@/` alias) apply.

## Open questions & assumptions

- Future memories: pattern is 4 sheets per clip in `public/story/memory_N_*.webp`; whether all future clips use identical 4×4/64-frame/16fps format is unconfirmed.
- Whether future ended stages should also show a heart note card (like memory 1) is unknown.
- `/memory-2` is a placeholder; its actual content/animation TBD.
- Optional audio dropped for memory 1 ("no sound"); whether future clips need audio is unknown.