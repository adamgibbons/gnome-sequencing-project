// Pure reel math, no DOM. `pos` is measured in tiles: when it is a whole
// number k, tile k sits in the center slot. Direction only matters when
// reading the picture (and rendering): the tile under the slot is dir * pos.

export const mod = (a, n) => ((a % n) + n) % n

export function createReel({ symbols, speed, dir, pos = 0 }) {
  return { symbols, speed, dir, pos, state: 'spinning', stop: null }
}

// The first whole tile at least `minSlide` ahead, so a stop always coasts
// forward onto a picture and never backs up.
export function stopTarget(pos, minSlide) {
  return Math.ceil(pos + minSlide)
}

// Begin a constant deceleration from the current speed that ends exactly on
// the target: a = v0² / 2d, duration = 2d / v0. Speed is continuous at the
// moment of the press.
export function requestStop(reel, minSlide) {
  if (reel.state !== 'spinning') return false
  const target = stopTarget(reel.pos, minSlide)
  const d = target - reel.pos
  const v0 = reel.speed
  reel.stop = { p0: reel.pos, target, v0, a: (v0 * v0) / (2 * d), duration: (2 * d) / v0, t: 0 }
  reel.state = 'stopping'
  return true
}

// Advance a reel by dt seconds.
export function update(reel, dt) {
  if (reel.state === 'spinning') {
    reel.pos += reel.speed * dt
  } else if (reel.state === 'stopping') {
    const s = reel.stop
    s.t += dt
    if (s.t >= s.duration) {
      reel.pos = s.target
      reel.state = 'stopped'
    } else {
      reel.pos = s.p0 + s.v0 * s.t - 0.5 * s.a * s.t * s.t
    }
  }
}

export function centerIndex(reel) {
  return mod(Math.round(reel.dir * reel.pos), reel.symbols.length)
}

export const centerSymbol = (reel) => reel.symbols[centerIndex(reel)]
