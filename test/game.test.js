import { describe, it, expect } from 'vitest'
import { createGame, press, tick } from '../src/game.js'
import { ROWS, SYMBOLS, PRIZES, MIN_SLIDE } from '../src/config.js'

// Tests run against the real config, so they cover however many rows and
// pictures the game currently has.
const newGame = () => createGame({ rows: ROWS, symbols: SYMBOLS, prizes: PRIZES, minSlide: MIN_SLIDE, random: () => 0 })
const settle = (game) => tick(game, 10)

// Place a reel so its next stop lands on symbol index k. A reel at whole tile
// p settles on p + 1 (MIN_SLIDE < 1), and reads index dir * (p + 1).
const aim = (reel, k) => (reel.pos = reel.dir * k - 1)

function playRound(game, picks) {
  game.reels.forEach((reel, i) => aim(reel, picks[i]))
  game.reels.forEach(() => press(game))
  settle(game)
}

describe('game', () => {
  it(`has ${ROWS.length} rows and ${SYMBOLS.length} pictures, each with a prize`, () => {
    const game = newGame()
    expect(game.reels).toHaveLength(ROWS.length)
    for (const s of SYMBOLS) expect(PRIZES[s]).toBeGreaterThan(0)
  })

  it('stops rows in order, one per press', () => {
    const game = newGame()
    for (let i = 0; i < ROWS.length; i++) {
      press(game)
      expect(game.reels.map((r) => r.state)).toEqual(ROWS.map((_, j) => (j <= i ? 'stopping' : 'spinning')))
    }
  })

  it('ignores presses while the last rows settle', () => {
    const game = newGame()
    ROWS.forEach(() => press(game))
    const reels = game.reels
    press(game)
    expect(game.phase).toBe('playing')
    expect(game.reels).toBe(reels)
    expect(game.next).toBe(ROWS.length)
  })

  it.each(SYMBOLS.map((s, k) => [s, k]))('awards the %s prize when every row lands on it', (symbol, k) => {
    const game = newGame()
    playRound(game, ROWS.map(() => k))
    expect(game.phase).toBe('result')
    expect(game.result).toEqual({ match: true, symbol, prize: PRIZES[symbol] })
    expect(game.lives).toBe(PRIZES[symbol])
  })

  it('awards nothing when any one row differs', () => {
    for (let odd = 0; odd < ROWS.length; odd++) {
      const game = newGame()
      playRound(game, ROWS.map((_, i) => (i === odd ? 1 : 0)))
      expect(game.result).toEqual({ match: false, symbol: null, prize: 0 })
      expect(game.lives).toBe(0)
    }
  })

  it('starts a new round on the next press and keeps lives', () => {
    const game = newGame()
    playRound(game, ROWS.map(() => 0))
    const won = game.lives
    press(game)
    expect(game.phase).toBe('playing')
    expect(game.result).toBeNull()
    expect(game.next).toBe(0)
    expect(game.reels.every((r) => r.state === 'spinning')).toBe(true)
    expect(game.lives).toBe(won)
  })
})
