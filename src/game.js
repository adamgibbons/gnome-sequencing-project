import { createReel, requestStop, update, centerSymbol } from './reel.js'

// Game state machine. phase: 'playing' (rows spinning or settling) → 'result'.
// A single input, press(), stops the next row in order, or starts a new round
// once the result is showing.

export function createGame({ rows, symbols, prizes, minSlide, random = Math.random }) {
  const game = { rows, symbols, prizes, minSlide, random, reels: [], next: 0, phase: 'playing', result: null, lives: 0 }
  startRound(game)
  return game
}

export function startRound(game) {
  game.reels = game.rows.map((row) =>
    createReel({ symbols: game.symbols, speed: row.speed, dir: row.dir, pos: game.random() * game.symbols.length }),
  )
  game.next = 0
  game.phase = 'playing'
  game.result = null
}

export function press(game) {
  if (game.phase === 'result') {
    startRound(game)
  } else if (game.next < game.reels.length) {
    requestStop(game.reels[game.next], game.minSlide)
    game.next++
  }
  // Otherwise every row is already settling: ignore the press.
}

export function tick(game, dt) {
  for (const reel of game.reels) update(reel, dt)
  if (game.phase === 'playing' && game.reels.every((r) => r.state === 'stopped')) {
    const shown = game.reels.map(centerSymbol)
    const match = shown.every((s) => s === shown[0])
    const prize = match ? game.prizes[shown[0]] : 0
    game.lives += prize
    game.result = { match, symbol: match ? shown[0] : null, prize }
    game.phase = 'result'
  }
}
