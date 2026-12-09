import { SPRITE, tileSvg } from './art.js'
import { mod } from './reel.js'
import { VISIBLE_TILES } from './config.js'

// Each row is a strip of repeated tiles built once; a frame only moves it with
// translateX. Translation is taken modulo one period of the strip, so wrapping
// is seamless. The strip starts one period early so there are always tiles to
// the left of the center slot, and `periods` copies cover the rest of the window.
export function createView(els, game) {
  const n = game.symbols.length
  const bands = game.rows.length
  const periods = Math.ceil(VISIBLE_TILES / n) + 2
  const strip = (band) =>
    Array.from({ length: periods * n }, (_, j) => tileSvg(game.symbols[j % n], band, bands)).join('')

  els.machine.innerHTML =
    SPRITE +
    game.rows.map((_, i) => `<div class="row"><div class="strip">${strip(i)}</div></div>`).join('') +
    '<div class="slot" aria-hidden="true"></div>'
  els.machine.style.setProperty('--rows', bands)

  const view = { ...els, n, strips: [...els.machine.querySelectorAll('.strip')], width: 0, tile: 0, text: null, lives: null }
  layout(view)
  return view
}

export function layout(view) {
  view.width = view.machine.clientWidth
  view.tile = view.width / VISIBLE_TILES
  view.machine.style.setProperty('--tile', `${view.tile}px`)
}

export function draw(view, game) {
  game.reels.forEach((reel, i) => {
    const offset = mod(reel.dir * reel.pos, view.n) + view.n // + n: strip starts one period early
    const x = view.width / 2 - (offset + 0.5) * view.tile
    view.strips[i].style.transform = `translateX(${x}px)`
  })

  const text = statusText(game)
  if (text !== view.text) view.status.textContent = view.text = text
  if (game.lives !== view.lives) view.livesEl.textContent = view.lives = game.lives
}

function statusText(game) {
  if (game.phase === 'result') {
    const { match, symbol, prize } = game.result
    return match ? `MATCH: ${symbol}, +${prize} lives. Press to play again.` : 'No match. Press to play again.'
  }
  return game.next < game.reels.length ? `Press to stop row ${game.next + 1}` : '…'
}
