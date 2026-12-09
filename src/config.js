// Gnomes on every reel, in strip order. This must match the column order of
// the sprite sheets: column k of every sheet is part of gnome SYMBOLS[k].
export const SYMBOLS = ['red', 'green', 'blue']

// Lives won when every row lands on the same gnome.
export const PRIZES = { red: 2, green: 3, blue: 5 }

// Sprite geometry, in sprite-sheet pixels. Each sheet is SYMBOLS.length
// columns of CELL_WIDTH; everything is scaled so one column = one tile.
export const CELL_WIDTH = 643 / 3
export const FRAME_HEIGHT = 428 // machine height

// One entry per row, top to bottom. Rows are overlapping transparent layers:
// `top` and `height` place the sheet inside the frame, `z` sets stacking.
// Speed is in tiles per second; dir 1 slides left, -1 right.
export const ROWS = [
  { sheet: '/sprites/hats.png', top: -10, height: 228, z: 1, speed: 1.6, dir: 1 },
  { sheet: '/sprites/beards.png', top: 150, height: 174, z: 2, speed: 2.5, dir: -1 },
  { sheet: '/sprites/bellies.png', top: 195, height: 198, z: 0, speed: 3.4, dir: 1 },
]

// A stopped row always coasts at least this many tiles before settling.
export const MIN_SLIDE = 0.6

// How many tiles wide the machine window is (center gnome + partial neighbors).
export const VISIBLE_TILES = 2.5
