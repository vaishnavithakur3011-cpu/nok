export const WALK = {
  frameW: 390, // The width of one walking frame in pixels.
  frameH: 310, // The height of one walking frame in pixels.
  cols: 5, // The number of columns in each walking sheet.
  rows: 6, // The number of rows in each walking sheet.
  perSheet: 30, // The number of walking frames in each sheet.
  frames: 80, // The total number of walking frames.
  fps: 24, // The walking playback rate in frames per second.
  girlHeightPx: 294, // The visible character height used for responsive scaling.
  feetY: 304, // The vertical foot line inside a walking frame.
} as const;

export const PEEK = {
  frameW: 162, // The width of one peeking frame in pixels.
  frameH: 464, // The height of one peeking frame in pixels.
  cols: 8, // The number of columns in the peeking sheet.
  rows: 4, // The number of rows in the peeking sheet.
  frames: 26, // The total number of peeking frames.
  fps: 12, // The peeking playback rate in frames per second.
} as const;

export const PEEK_SCALE_RATIO = 0.585; // The peek scale relative to the walking sprite.

export const GIRL_HEIGHT_VH = {
  portrait: 40, // The walking character height on portrait screens, as a viewport percentage.
  landscape: 62, // The walking character height on landscape screens, as a viewport percentage.
} as const;

export const GROUND_Y = {
  portrait: 76, // The foot line on portrait screens, as a viewport percentage from the top.
  landscape: 84, // The foot line on landscape screens, as a viewport percentage from the top.
} as const;

export const CART_HIT = {
  x: 0.38, // The cart button left edge within the final walking frame.
  y: 0.68, // The cart button top edge within the final walking frame.
  w: 0.40, // The cart button width within the final walking frame.
  h: 0.27, // The cart button height within the final walking frame.
} as const;

export const COLORS = {
  pinkStart: '#ffe4ee',
  pinkEnd: '#ffc9dc',
  peachCorner: '#ffd6c2',
  lavenderCorner: '#eadfff',
  rose: '#bd5478',
  deepRose: '#9f3f61',
  button: '#f58eae',
  buttonGlow: '#ffb8cf',
  white: '#fff9fb',
} as const;
