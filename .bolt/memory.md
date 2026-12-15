# Project memory

## Product intent & audience

- Romantic personal website; landing at `/` is a sprite-animation love-letter intro leading to `/story`; audience is a single recipient (site named "Vaishu's Heart"); intimate, tap-driven flow: peek → tap → walk → heart-cart → `/story` → `/memory-2` → `/memory-3` → `/memory-4` → `/memory-5`.
- Strictly frontend-only (Vite + React + Tailwind + framer-motion); no backend, no 3D, no sound in clips.
- Memory pages share one auto-advancing state-machine pattern: entering → text (memory 1 only) → sparkles → full-screen sprite-sheet clip → ended (heart note card + "Next ♡" pill).
- Memory 1 (`/story`): text1 → text2 → sparkles → 4s clip (stairs) with overlay note layout. Memory 2 (`/memory-2`): 4s clip (desk, hands together), "side" note layout. Memory 3 (`/memory-3`): 4s car clip, "side" layout, long lowercase note. Memory 4 (`/memory-4`): placeholder with enlarged heart ("Next memory coming soon ♡"). Memory 5 (`/memory-5`): birthday page — "happy birthday" title + full verbatim birthday letter on the soft pink card style, back link to memory 4.

## Brand personality & voice

- Playful, shy, affectionate: lowercase, minimal copy, heart-suffixed ("Next memory coming soon ♡", "loading ♡").
- "Fredoka" rounded font throughout; soft rose (#a8415f) text on heart cards.

## Visual design & UX direction

- Landing: full-screen 100dvh, no scroll; soft pink pastel gradient (#ffe4ee → #ffc9dc) with drifting blurred circles; pink radial-wipe navigation. Frozen — never modify.
- Shared memory-page look: soft pink gradient background, glass cards, ~600ms crossfades, pink wipe navigation between pages.
- Heart note card: inline SVG heart, glassy gradient #fff5f8 → #ffd9e6, stroke #f7a8c4, soft pink shadow; default width min(88vw, 360px) phone / 380px desktop, overridable per clip via `NOTE_WIDTH` (portrait/landscape strings); vh-clamped on short screens; auto-fit Fredoka text via ResizeObserver (shrink from clamp(12px, 3.4vw, 16px) in 0.5px steps, min 10px; grow heart height up to 120% before overflowing); ~600ms spring pop, then ±4px 4s float + drifting hearts; reduced-motion → fade, no float/hearts. Layouts: "overlay" (over clip, translucent scrim, memory 1) and "side" (memories 2–3): landscape → clip scales ~68%, slides left (700ms easeInOut), card on right half; portrait → clip contained center, card below, never overlapping Next button or cut off at 360×640.
- Memory 4 uses a slightly larger heart than the default (user-requested bump; other memories unchanged).
- FramePlayer (canvas flipbook): fixed inset-0 100dvh/100vw, canvas sized to displayed rect × devicePixelRatio (cap 2), high-quality smoothing; 16 fps via ONE rAF loop using elapsed time; plays once, holds last frame; aspect ≥ 1.2 COVER centered, portrait CONTAIN with gradient bars; sheets preloaded with `new Image()` during prior stages; "loading ♡" pulse; sheet load failure → skip to Next.
- SparkleBurst: golden-white/pink four-point stars, twinkle + upward drift (memory 1: ~60 over 1800ms ending in flash; others: 20–30 over 1200ms); fewer under 768px; none with reduced-motion.
- "Next ♡" pill: pink gradient, white bold Fredoka, glow pulse, min 56×160px, safe-area inset, fades in ≥500ms after last frame, bottom center; click → soft pink wipe → next route.
- Long-text pages (memory 5 letter) reuse the same soft pink card styling; letter shown under a "happy birthday" title, with a back link.
- Quality bar: no scroll/bounce (overflow hidden, 100dvh), 60fps on mid-range phones, rAF cleanup, no TS/console errors; deep-links work from the first stage.
- Accessibility/perf: ≥56px touch targets, transform/opacity animations only, prefers-reduced-motion respected, silent preload of next memory's sheets during current playback.

## Decisions, constraints & rationale

- `src/components/story/config.ts` is the single tweakables file: `CLIPS` array, one entry per memory: `{ sheets (4 webp paths in public/story/), cols 4, rows 4, frameW 640, frameH 360, framesPerSheet 16, totalFrames 64, fps 16, NOTE_TEXT, NOTE_LAYOUT ("overlay" | "side"), optional NOTE_WIDTH, NEXT_ROUTE }`. CLIPS[0] (stairs) overlay → `/memory-2`; CLIPS[1] (desk) side → `/memory-3`; CLIPS[2] (car) side → `/memory-4`.
- Note texts are verbatim per user — do not alter wording. Same applies to the memory-5 birthday letter (written exactly as the user supplied it, including casual spellings/punctuation).
- Reusable story components: `FramePlayer` (clip config), `HeartNote` (text + layout + width override), `SparkleBurst`. Files: `src/pages/{Story,Memory2,Memory3,Memory4,Memory5}.tsx`, `src/components/story/{config.ts, SparkleBurst.tsx, FramePlayer.tsx, HeartNote.tsx}`.
- Clips are 4 static sprite sheets (canvas flipbook), 2560×1440, 4×4 grid of 640×360, 64 frames at 16 fps, no sound; sheets in `public/story/memory_N_1..4.webp`, preloaded during the previous memory's playback.
- Landing page (`Index.tsx`, `SpriteGirl.tsx`, its `config.ts`) is frozen — user explicitly said not to touch it.
- One rAF loop writing to DOM refs (no per-frame React state); framer-motion transition delays must be numeric.
- Adding a memory N: append a CLIPS entry, create the route page (reuse Memory2/Memory3 pattern), register route; previous entry's NEXT_ROUTE points to it.
- `.bolt/prompt` global instructions (beautiful non-cookie-cutter design, JSX/Tailwind/Lucide defaults, `@/` alias) apply.

## Open questions & assumptions

- Assumed all future clips use the identical 4-sheet / 4×4 / 64-frame / 16fps format — confirmed for memories 1–3.
- Memory 4 is still a visual placeholder (only heart enlarged so far); whether it eventually gets its own clip/animation is TBD.
- `/memory-5` birthday letter is the current finale; whether more memories follow it is unknown.
- No audio in any clip so far; whether future clips need audio is unknown.