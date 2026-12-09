import { describe, it, expect } from 'vitest'
import { mod, createReel, stopTarget, requestStop, update, centerIndex, centerSymbol } from '../src/reel.js'

const SYMBOLS = ['a', 'b']
const MIN_SLIDE = 0.6

describe('mod', () => {
  it('wraps negatives into [0, n)', () => {
    expect(mod(-1, 2)).toBe(1)
    expect(mod(-2, 2)).toBe(0)
    expect(mod(5, 2)).toBe(1)
    expect(mod(-0.25, 2)).toBeCloseTo(1.75)
  })
})

describe('stopTarget', () => {
  it('is the first whole tile at least MIN_SLIDE ahead', () => {
    for (const pos of [0, 0.39, 0.4, 0.41, 1.999, 3, 12.25, -0.7]) {
      const t = stopTarget(pos, MIN_SLIDE)
      expect(Number.isInteger(t)).toBe(true)
      expect(t).toBeGreaterThanOrEqual(pos + MIN_SLIDE)
      expect(t - 1).toBeLessThan(pos + MIN_SLIDE)
    }
  })
})

describe('stopping', () => {
  function runStop(startPos, speed = 2.5, dt = 1 / 120) {
    const reel = createReel({ symbols: SYMBOLS, speed, dir: 1, pos: startPos })
    expect(requestStop(reel, MIN_SLIDE)).toBe(true)
    const target = reel.stop.target
    const path = [reel.pos]
    for (let i = 0; i < 10_000 && reel.state !== 'stopped'; i++) {
      update(reel, dt)
      path.push(reel.pos)
    }
    return { reel, target, path, speed, dt }
  }

  it('lands exactly on the target without backing up or overshooting', () => {
    for (const start of [0, 0.3, 0.95, 7.42]) {
      const { reel, target, path } = runStop(start)
      expect(reel.state).toBe('stopped')
      expect(reel.pos).toBe(target)
      for (let i = 1; i < path.length; i++) {
        expect(path[i]).toBeGreaterThanOrEqual(path[i - 1])
        expect(path[i]).toBeLessThanOrEqual(target)
      }
    }
  })

  it('starts at the spin speed and slows down every step', () => {
    const { path, speed, dt } = runStop(0.3)
    const steps = path.slice(1).map((p, i) => p - path[i])
    expect(steps[0] / dt).toBeCloseTo(speed, 1) // no jump in speed at the press
    for (let i = 1; i < steps.length - 1; i++) expect(steps[i]).toBeLessThan(steps[i - 1])
  })

  it('ignores a second stop request', () => {
    const reel = createReel({ symbols: SYMBOLS, speed: 1, dir: 1 })
    requestStop(reel, MIN_SLIDE)
    expect(requestStop(reel, MIN_SLIDE)).toBe(false)
  })
})

describe('centerIndex', () => {
  const at = (pos, dir) => centerIndex(createReel({ symbols: SYMBOLS, speed: 1, dir, pos }))

  it('reads the tile under the slot in both directions', () => {
    expect(at(0, 1)).toBe(0)
    expect(at(3, 1)).toBe(1)
    expect(at(2, -1)).toBe(0)
    expect(at(3, -1)).toBe(1)
    expect(at(-1, 1)).toBe(1)
    expect(centerSymbol(createReel({ symbols: SYMBOLS, speed: 1, dir: -1, pos: 1 }))).toBe('b')
  })
})
