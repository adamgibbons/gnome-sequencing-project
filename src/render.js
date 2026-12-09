import { mod } from './reel.js'
import { VISIBLE_TILES, CELL_WIDTH, FRAME_HEIGHT } from './config.js'

// Each row is an overlapping layer whose strip is its sprite sheet repeated
// horizontally (one sheet = one period of the reel). A frame only moves the
// strip with translateX, taken modulo one period, so wrapping is seamless. The
// strip starts one period early so there is always art left of the center slot.
//
// Geometry comes from config in sprite pixels; CSS scales it by --scale
// (tile width / CELL_WIDTH), so one sheet column is exactly one tile wide.
export function createView(els, game) {
  const n = game.symbols.length
  const periods = Math.ceil(VISIBLE_TILES / n) + 2

  els.machine.innerHTML =
    game.rows
      .map(
        (row) =>
          `<div class="row" style="--top:${row.top};--h:${row.height};--z:${row.z}">` +
          `<div class="strip" style="background-image:url(${row.sheet})"></div></div>`,
      )
      .join('') + '<div class="slot" aria-hidden="true"></div>'
  els.machine.style.setProperty('--n', n)
  els.machine.style.setProperty('--strip-tiles', periods * n)
  els.machine.style.setProperty('--frame-h', FRAME_HEIGHT)

  const view = { ...els, n, strips: [...els.machine.querySelectorAll('.strip')], width: 0, tile: 0, text: null, lives: null }
  layout(view)
  return view
}

export function layout(view) {
  view.width = view.machine.clientWidth
  view.tile = view.width / VISIBLE_TILES
  view.machine.style.setProperty('--tile', `${view.tile}px`)
  view.machine.style.setProperty('--scale', view.tile / CELL_WIDTH)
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
    return match ? `MATCH: ${symbol} gnome, +${prize} lives. Press to play again.` : 'No match. Press to play again.'
  }
  return game.next < game.reels.length ? `Press to stop row ${game.next + 1}` : '…'
}
