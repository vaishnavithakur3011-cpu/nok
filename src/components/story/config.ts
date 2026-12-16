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
  NOTE_MAX_HEIGHT_SCALE?: number;
  NOTE_MIN_FONT_SIZE?: number;
  COMPACT_SCALE?: number;
  PORTRAIT_CLIP_HEIGHT_RATIO?: number;
  NEXT_ROUTE: string;
};

export const TEXT_1 = 'I love you…';
export const TEXT_2 = "let's go on a trip down memory lane…";
export const TEXT_1_MS = 2600;
export const TEXT_2_MS = 3200;
export const BIRTHDAY_TITLE = 'happy birthday';
export const BIRTHDAY_LETTER =
  "happy birthday my love!!! i love you a lotttt....you are such a blessing in everyone's life. i am so sorry i couldnt be there with you on your birthday. i hope you have a great year ahead with me hehe. i miss u a lot. i wish i could come and if i could i would hug you then kiss you and give you a gift and hug you again. your eyes are the most beautiful view i get to see. the taste of your lips is the best luxury i could ever have. i love you . happy birthday . may krishna bhagwan,kaal bhairav ji and kaali maa n hanuman ji n narsimha ji bless you with me!!!!! hehe and also happiness,joy,health,safety,money and ambition.love you babyyy";
export const BIRTHDAY_SPECIAL_LETTER =
  'there is not a single moment i dont think about you. you make my mornings beautiful. you are the most special thing to ever happen to me. you are the color of my sky. you are so special. every moment since i met you feels like it was meant to happen. it was meant to bring us together. i have always known you are special. so happy birthday my special person.';
export const BIRTHDAY_SIGN_OFF = 'with love, your vaishu bachi';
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
    NOTE_MAX_HEIGHT_SCALE: 1.2,
    NOTE_MIN_FONT_SIZE: 10,
    NEXT_ROUTE: '/memory-4',
  },
  {
    sheets: [
      '/story/memory_4_1.webp',
      '/story/memory_4_2.webp',
      '/story/memory_4_3.webp',
      '/story/memory_4_4.webp',
    ],
    cols: 4,
    rows: 4,
    frameW: 640,
    frameH: 360,
    framesPerSheet: 16,
    totalFrames: 64,
    fps: 16,
    NOTE_TEXT:
      'you are full of so much light and joy....you always bring a smile to my face no matter what has happened . you are always there for your family and me. you make anything possible for me. i wanna eat waffle. u get 1. i want a pooh keychain. u get 1 for me. u make me feel valued,heard and safe. i feel like a little kid around you. i feel like i can finally be like a little duck or penguin with you. my feet dance when i talk to you, my heart feels joyous, i speak my mind with you and its all because you are such a good person who just does everything he can for someone he loves. i love you baby...',
    NOTE_LAYOUT: 'side',
    NOTE_WIDTH: { portrait: 'min(96vw, 440px)', landscape: '500px' },
    NOTE_MAX_HEIGHT_SCALE: 1.8,
    NOTE_MIN_FONT_SIZE: 11,
    COMPACT_SCALE: 0.6,
    PORTRAIT_CLIP_HEIGHT_RATIO: 0.4,
    NEXT_ROUTE: '/memory-5',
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
