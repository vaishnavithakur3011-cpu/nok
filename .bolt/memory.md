# Project memory

## Product intent & audience

- Romantic personal website; landing at `/` is a sprite-animation love-letter intro leading to `/story`; audience is a single recipient (site named "Vaishu's Heart"); intimate, tap-driven flow: peek → tap → walk → heart-cart → `/story` → `/memory-2` → `/memory-3`.
- Strictly frontend-only (Vite + React + Tailwind + framer-motion); no backend, no 3D, no sound in clips.
- Memory pages share one auto-advancing state-machine pattern: entering → text (memory 1 only) → sparkles → full-screen sprite-sheet clip → ended (heart note card + "Next ♡" pill).
- Memory 1 (`/story`): text1 → text2 → sparkles → 4s clip (stairs) with overlay note layout. Memory 2 (`/memory-2`): entering fade+sparkles → 4s clip (desk, hands together) with "side" note layout → `/memory-3` placeholder ("Next memory coming soon ♡", back link to `/memory-2`).

## Brand personality & voice

- Playful, shy, affectionate: lowercase, minimal copy, heart-suffixed ("Next memory coming soon ♡", "loading ♡").
- "Fredoka" rounded font throughout; soft rose (#a8415f) text on heart cards.

## Visual design & UX direction

- Landing: full-screen 100dvh, no scroll; soft pink pastel gradient (#ffe4ee → #ffc9dc) with drifting blurred circles; pink radial-wipe navigation. Frozen — never modify.
- Shared memory-page look: soft pink gradient background, glass cards, ~600ms crossfades, pink wipe navigation between pages.
- Heart note card: inline SVG heart path, glassy gradient #fff5f8 → #ffd9e6, stroke #f7a8c4, soft pink shadow; width min(88vw, 360px) phone / 380px desktop, vh-clamped on short screens; auto-fit Fredoka text via ResizeObserver (shrink from clamp(12px, 3.4vw, 16px) in 0.5px steps, min 10.5px); ~600ms spring pop, then ±4px 4s float + tiny drifting hearts; reduced-motion → fade. Two layouts: "overlay" (over clip with translucent scrim rgba(255,228,238,0.35), memory 1) and "side" (memory 2, no scrim): landscape/wide → clip scales to ~68% and slides left (700ms easeInOut, transform only, rounded corners + shadow), card vertically centered on right half; portrait → clip contained center, card below in pink space, never overlapping Next button or cut off at 360×640.
- FramePlayer (canvas flipbook): fixed inset-0 100dvh/100vw, canvas sized to displayed rect × devicePixelRatio (cap 2), high-quality smoothing; 16 fps driven by ONE rAF loop using elapsed time; plays once, holds last frame; landscape/wide (aspect ≥ 1.2) COVER centered, portrait CONTAIN full-width with gradient bars; sheets preloaded with `new Image()` during prior stages; "loading ♡" pulse if not ready; sheet load failure → skip to Next button.
- SparkleBurst: golden-white/pink four-point stars, twinkle + upward drift (memory 1: ~60 over 1800ms ending in flash; memory 2: 20–30 over 1200ms); fewer under 768px; none with reduced-motion; transform/opacity only.
- "Next ♡" pill: pink gradient, white bold Fredoka, glow pulse, min 56×160px, env(safe-area-inset-bottom), fades in ≥500ms after last frame, bottom center; click → soft pink wipe → next route.
- Quality bar: no scroll/bounce (overflow hidden, 100dvh), 60fps on mid-range phones, rAF cleanup on unmount, no TS/console errors; direct deep-link loads work from the first stage.
- Accessibility/perf: ≥56px touch targets, transform/opacity animations only, prefers-reduced-motion respected, silent preload of the NEXT memory's sheets during current playback.

## Decisions, constraints & rationale

- `src/components/story/config.ts` is the single tweakables file: `CLIPS` array, one entry per memory. Each entry: `{ sheets (4 webp paths in public/story/), cols 4, rows 4, frameW 640, frameH 360, framesPerSheet 16, totalFrames 64, fps 16, NOTE_TEXT, NOTE_LAYOUT ("overlay" | "side"), NEXT_ROUTE }`. CLIPS[0] (stairs) uses NOTE_LAYOUT "overlay" → "/memory-2"; CLIPS[1] (desk) uses "side" → "/memory-3". Note texts are verbatim per user (CLIPS[0] lowercase with "..."; CLIPS[1] keeps capital W in "With you") — do not alter wording.
- Reusable story components (minimally refactored, `/story` behavior unchanged): `FramePlayer` takes a clip config; `HeartNote` takes text + layout; `SparkleBurst` reused by memory 2 entering stage. Files: `src/pages/Story.tsx` (state machine), `src/pages/Memory2.tsx` (`/memory-2` state machine: entering → clip → ended), `src/pages/Memory3.tsx` (`/memory-3` placeholder), `src/components/story/{config.ts, SparkleBurst.tsx, FramePlayer.tsx, HeartNote.tsx}`.
- Clips are 4 static sprite sheets (canvas flipbook), 2560×1440, 4×4 grid of 640×360, 64 frames at 16 fps, left-to-right then top-to-bottom, no sound; sheets in `public/story/memory_N_1..4.webp`.
- CLIPS[1] sheets silently preloaded/decoded during `/story` clip playback so `/memory-2` starts instantly.
- Landing page (`Index.tsx`, `SpriteGirl.tsx`, its `config.ts`) is frozen — user explicitly said not to touch it.
- One rAF loop writing to DOM refs (no per-frame React state) for canvas playback.
- framer-motion transition delays must be numeric (string delay throws).
- Adding a memory N: append a CLIPS entry, create the route page (reuse Story/Memory2 pattern), register route; previous entry's NEXT_ROUTE points to it.
- `.bolt/prompt` global instructions (beautiful non-cookie-cutter design, JSX/Tailwind/Lucide defaults, `@/` alias) apply.

## Open questions & assumptions

- Assumed all future clips use the identical 4-sheet / 4×4 / 64-frame / 16fps format — unconfirmed beyond memories 1–2.
- Whether future memories use "overlay" or "side" note layout (or need new layouts) is chosen per memory; pattern not yet fixed.
- `/memory-3` is a placeholder; its actual content/animation TBD.
- No audio in any clip so far; whether future clips need audio is unknown.