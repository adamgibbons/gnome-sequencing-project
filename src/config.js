// Pictures on every reel, in strip order. Index = position on the strip.
export const SYMBOLS = ['circle', 'triangle']

// Lives won when every row lands on the same picture.
export const PRIZES = { circle: 2, triangle: 3 }

// One entry per row, top to bottom. `slice` picks which band of the picture
// the row shows; speed is in tiles per second; dir 1 slides left, -1 right.
export const ROWS = [
  { slice: 'top', speed: 1.6, dir: 1 },
  { slice: 'bottom', speed: 2.5, dir: -1 },
]

// A stopped row always coasts at least this many tiles before settling.
export const MIN_SLIDE = 0.6

// How many tiles wide the machine window is (center picture + partial neighbors).
export const VISIBLE_TILES = 2.5
