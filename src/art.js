// Wireframe placeholder pictures, each drawn once in a 100×100 box. A row tile
// shows one horizontal band of a picture by narrowing the viewBox, so the bands
// of a matched picture line up exactly across rows.
const PICTURES = {
  circle: '<circle cx="50" cy="50" r="34" vector-effect="non-scaling-stroke" />',
  triangle: '<polygon points="50,12 88,86 12,86" vector-effect="non-scaling-stroke" />',
}

const SLICES = { top: '0 0 100 50', bottom: '0 50 100 50' }

export const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(
  PICTURES,
)
  .map(([name, shape]) => `<g id="pic-${name}">${shape}</g>`)
  .join('')}</defs></svg>`

export const tileSvg = (symbol, slice) =>
  `<svg class="tile" viewBox="${SLICES[slice]}" aria-hidden="true"><use href="#pic-${symbol}" /></svg>`
