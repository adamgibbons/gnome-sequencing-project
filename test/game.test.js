import { describe, it, expect } from 'vitest'
import { createGame, press, tick } from '../src/game.js'

const ROWS = [
  { slice: 'top', speed: 1.6, dir: 1 },
  { slice: 'bottom', speed: 2.5, dir: -1 },
]
const SYMBOLS = ['circle', 'triangle']
const PRIZES = { circle: 2, triangle: 3 }

const newGame = () => createGame({ rows: ROWS, symbols: SYMBOLS, prizes: PRIZES, minSlide: 0.6, random: () => 0 })
const settle = (game) => tick(game, 10)

// With minSlide 0.6, a reel pressed at pos p settles on ceil(p + 0.6).
// Row 0 (dir 1) at pos 0 → tile 1 → triangle.
// Row 1 (dir -1) at pos 0 → tile -1 → triangle; at pos 1 → tile -2 → circle.
function playRound(game, row1Pos) {
  game.reels[0].pos = 0
  game.reels[1].pos = row1Pos
  press(game)
  press(game)
  settle(game)
}

describe('game', () => {
  it('stops rows in order, one per press', () => {
    const game = newGame()
    press(game)
    expect(game.reels.map((r) => r.state)).toEqual(['stopping', 'spinning'])
    press(game)
    expect(game.reels.map((r) => r.state)).toEqual(['stopping', 'stopping'])
  })

  it('ignores presses while the last rows settle', () => {
    const game = newGame()
    press(game)
    press(game)
    const reels = game.reels
    press(game)
    expect(game.phase).toBe('playing')
    expect(game.reels).toBe(reels)
    expect(game.next).toBe(2)
  })

  it('awards the picture prize on a match', () => {
    const game = newGame()
    playRound(game, 0)
    expect(game.phase).toBe('result')
    expect(game.result).toEqual({ match: true, symbol: 'triangle', prize: 3 })
    expect(game.lives).toBe(3)
  })

  it('awards nothing on a mismatch', () => {
    const game = newGame()
    playRound(game, 1)
    expect(game.result).toEqual({ match: false, symbol: null, prize: 0 })
    expect(game.lives).toBe(0)
  })

  it('starts a new round on the next press and keeps lives', () => {
    const game = newGame()
    playRound(game, 0)
    press(game)
    expect(game.phase).toBe('playing')
    expect(game.result).toBeNull()
    expect(game.next).toBe(0)
    expect(game.reels.every((r) => r.state === 'spinning')).toBe(true)
    expect(game.lives).toBe(3)
  })
})
