import { ROWS, SYMBOLS, PRIZES, MIN_SLIDE } from './config.js'
import { createGame, press, tick } from './game.js'
import { createView, layout, draw } from './render.js'

const game = createGame({ rows: ROWS, symbols: SYMBOLS, prizes: PRIZES, minSlide: MIN_SLIDE })
const view = createView(
  {
    machine: document.getElementById('machine'),
    status: document.getElementById('status'),
    livesEl: document.getElementById('lives'),
  },
  game,
)

addEventListener('keydown', (e) => {
  if (e.code !== 'Space') return
  e.preventDefault() // don't scroll the page
  if (!e.repeat) press(game)
})
view.machine.addEventListener('pointerdown', () => press(game))
addEventListener('resize', () => layout(view))

let last = performance.now()
function frame(now) {
  // Clamp so a backgrounded tab doesn't make the reels jump when it returns.
  const dt = Math.min((now - last) / 1000, 0.1)
  last = now
  tick(game, dt)
  draw(view, game)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
