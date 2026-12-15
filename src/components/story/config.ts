export type NoteLayout = 'overlay' | 'side';

export type NoteWidth = {
  portrait: string;
  landscape: string;
};

export type ClipConfig = {
  sheets: readonly string[];
  cols: number;
  rows: number;
  frameW: number;
  frameH: number;
  framesPerSheet: number;
  totalFrames: number;
  fps: number;
  NOTE_TEXT: string;
  NOTE_LAYOUT: NoteLayout;
  NOTE_WIDTH?: NoteWidth;
  NEXT_ROUTE: string;
};

export const TEXT_1 = 'I love you…';
export const TEXT_2 = "let's go on a trip down memory lane…";
export const TEXT_1_MS = 2600;
export const TEXT_2_MS = 3200;
export const SPARKLE_MS = 1800;
export const MEMORY_ENTRY_MS = 500;
export const MEMORY_SPARKLE_MS = 1200;
export const MEMORY_SPARKLE_COUNT = 28;
export const FRAME_CROSSFADE_MS = 600;
export const SIDE_LAYOUT_MS = 700;

export const CLIPS = [
  {
    sheets: [
      '/story/memory_1_1.webp',
      '/story/memory_1_2.webp',
      '/story/memory_1_3.webp',
      '/story/memory_1_4.webp',
    ],
    cols: 4,
    rows: 4,
    frameW: 640,
    frameH: 360,
    framesPerSheet: 16,
    totalFrames: 64,
    fps: 16,
    NOTE_TEXT:
      'since the first time i met you, sitting on the staircase talking to you...you felt familiar to me...i never knew then in what sense but now i do. your presence has always brought a smile to my face',
    NOTE_LAYOUT: 'overlay',
    NEXT_ROUTE: '/memory-2',
  },
  {
    sheets: [
      '/story/memory_2_1.webp',
      '/story/memory_2_2.webp',
      '/story/memory_2_3.webp',
      '/story/memory_2_4.webp',
    ],
    cols: 4,
    rows: 4,
    frameW: 640,
    frameH: 360,
    framesPerSheet: 16,
    totalFrames: 64,
    fps: 16,
    NOTE_TEXT:
      'my hands fit right into your hands and since then i have felt so complete. With you, i understand the true meaning of a soulmate',
    NOTE_LAYOUT: 'side',
    NEXT_ROUTE: '/memory-3',
  },
  {
    sheets: [
      '/story/memory_3_1.webp',
      '/story/memory_3_2.webp',
      '/story/memory_3_3.webp',
      '/story/memory_3_4.webp',
    ],
    cols: 4,
    rows: 4,
    frameW: 640,
    frameH: 360,
    framesPerSheet: 16,
    totalFrames: 64,
    fps: 16,
    NOTE_TEXT:
      'the most magical moment of my life was when my lips met yours. that was the moment when i felt like i could control time because for me time had just stopped by and all i could see were hearts and you. all i knew was that i love you.',
    NOTE_LAYOUT: 'side',
    NOTE_WIDTH: { portrait: 'min(92vw, 400px)', landscape: '440px' },
    NEXT_ROUTE: '/memory-4',
  },
] as const satisfies readonly ClipConfig[];

export const CLIP = CLIPS[0];
export const NEXT_ROUTE = CLIP.NEXT_ROUTE;
export const NEXT_LABEL = 'Next ♡';
export const NEXT_MS = 500;
export const HEART_NOTE_TEXT = CLIP.NOTE_TEXT;
export const HEART_CARD_WIDTH = { phone: 'min(88vw, 360px)', desktop: '380px' } as const;
export const HEART_CARD_POSITION = {
  portrait: { bottom: '22%' },
  landscape: { bottom: '20%' },
} as const;

export const COLORS = {
  rose: '#9f3f61',
  softRose: '#bd5478',
  pink: '#f58eae',
  brightPink: '#ffb8cf',
  white: '#fff9fb',
  gold: '#fff0c2',
} as const;
