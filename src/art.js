// Wireframe placeholder pictures, each drawn once in a 100×100 box. A row tile
// shows one horizontal band of a picture by narrowing the viewBox, so the bands
// of a matched picture line up exactly across rows.
const SIZE = 100
const PICTURES = {
  circle: '<circle cx="50" cy="50" r="34" />',
  triangle: '<polygon points="50,12 88,86 12,86" />',
  plus: '<polygon points="38,14 62,14 62,38 86,38 86,62 62,62 62,86 38,86 38,62 14,62 14,38 38,38" />',
}

const withStroke = (shape) => shape.replace(' />', ' vector-effect="non-scaling-stroke" />')

export const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(
  PICTURES,
)
  .map(([name, shape]) => `<g id="pic-${name}">${withStroke(shape)}</g>`)
  .join('')}</defs></svg>`

// Band `band` of `bands` equal horizontal slices of the picture.
export const tileSvg = (symbol, band, bands) => {
  const h = SIZE / bands
  return `<svg class="tile" viewBox="0 ${band * h} ${SIZE} ${h}" aria-hidden="true"><use href="#pic-${symbol}" /></svg>`
}
