import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { ROWS, SYMBOLS, CELL_WIDTH } from '../src/config.js'

// The renderer trusts config for sprite geometry; catch a swapped or resized
// sheet here instead of as a misaligned reel in the browser.
const pngSize = (path) => {
  const buf = readFileSync(path)
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

describe('sprite sheets', () => {
  it.each(ROWS.map((row, i) => [i, row.sheet, row]))('row %i sheet %s matches config', (_, sheet, row) => {
    const { width, height } = pngSize(`public${sheet}`)
    expect(width).toBeCloseTo(CELL_WIDTH * SYMBOLS.length, 6)
    expect(height).toBe(row.height)
  })
})
