export const TEXT_1 = 'I love you…'; // The first message shown in the glass card.
export const TEXT_2 = "let's go on a trip down memory lane…"; // The second message shown in the glass card.
export const TEXT_1_MS = 2600; // How long the first message stays on screen.
export const TEXT_2_MS = 3200; // How long the second message stays on screen.
export const SPARKLE_MS = 1800; // The sparkle transition duration in milliseconds.
export const CLIP = {
  sheets: [
    '/story/memory_1_1.webp',
    '/story/memory_1_2.webp',
    '/story/memory_1_3.webp',
    '/story/memory_1_4.webp',
  ], // The sprite sheets holding the clip frames.
  cols: 4, // The number of columns in each sheet.
  rows: 4, // The number of rows in each sheet.
  frameW: 640, // The width of one clip frame in pixels.
  frameH: 360, // The height of one clip frame in pixels.
  framesPerSheet: 16, // The number of clip frames in each sheet.
  totalFrames: 64, // The total number of clip frames.
  fps: 16, // The clip playback rate in frames per second.
} as const; // The 4-second clip played fullscreen.
export const NEXT_ROUTE = '/memory-2'; // The route opened by the Next button.
export const NEXT_LABEL = 'Next ♡'; // The label shown on the Next button.
export const NEXT_MS = 500; // The delay before the Next button fades in.
export const HEART_NOTE_TEXT =
  'since the first time i met you, sitting on the staircase talking to you...you felt familiar to me...i never knew then in what sense but now i do. your presence has always brought a smile to my face'; // The message inside the heart-shaped card.
export const HEART_CARD_WIDTH = { phone: 'min(88vw, 360px)', desktop: '380px' } as const; // The heart card width.
export const HEART_CARD_POSITION = {
  portrait: { bottom: '22%' }, // The heart card bottom offset on portrait screens.
  landscape: { bottom: '20%' }, // The heart card bottom offset on landscape screens.
} as const; // The heart card position.

export const COLORS = {
  rose: '#9f3f61',
  softRose: '#bd5478',
  pink: '#f58eae',
  brightPink: '#ffb8cf',
  white: '#fff9fb',
  gold: '#fff0c2',
} as const;
