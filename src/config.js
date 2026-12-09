// Pictures on every reel, in strip order. Index = position on the strip.
export const SYMBOLS = ['circle', 'triangle', 'plus']

// Lives won when every row lands on the same picture.
export const PRIZES = { circle: 2, triangle: 3, plus: 5 }

// One entry per row, top to bottom. Row i shows band i of the pictures (the
// pictures are cut into as many horizontal bands as there are rows). Speed is
// in tiles per second; dir 1 slides left, -1 right.
export const ROWS = [
  { speed: 1.6, dir: 1 },
  { speed: 2.5, dir: -1 },
  { speed: 3.4, dir: 1 },
]

// A stopped row always coasts at least this many tiles before settling.
export const MIN_SLIDE = 0.6

// How many tiles wide the machine window is (center picture + partial neighbors).
export const VISIBLE_TILES = 2.5
