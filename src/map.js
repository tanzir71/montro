// Puts pieces on a MapLibre or Mapbox map as images, in any colours you like. The map then draws and turns thousands of them.
//   await addPieces(map, { car: CarPiece, 'car-busy': [CarPiece, { color: '#46a66c' }] }, { size: 40 })
//   layout: { 'icon-image': ['get', 'image'], 'icon-rotate': ['get', 'heading'], 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true }
import { toDataUri } from './svg.js';

/** A piece, an icon or a diagram as pixels, for maps and canvas libraries. */
export async function toImageData(input, { size = 32, ratio = 1, ...options } = {}) {
  const px = Math.round(size * ratio), img = new Image(), c = Object.assign(document.createElement('canvas'), { width: px, height: px }), g = c.getContext('2d', { willReadFrequently: true });
  img.src = toDataUri(input, { ...options, size: px }); await img.decode(); g.drawImage(img, 0, 0, px, px); return g.getImageData(0, 0, px, px);
}
/** Adds each piece to the map under the name you give it. Use [piece, options] to change its colour. */
export async function addPieces(map, pieces, { size = 40, ratio = Math.max(2, Math.ceil(globalThis.devicePixelRatio || 1)) } = {}) {
  await Promise.all(Object.entries(pieces).map(async ([name, x]) => {
    const [piece, options] = Array.isArray(x) && Array.isArray(x[0]) ? x : [x, {}]; if (!Array.isArray(piece)) throw new Error(`montro: "${name}" is not a piece. Import one, for example: import { CarPiece } from "@tanziro/montro/pieces"`);
    if (!map.hasImage(name)) map.addImage(name, await toImageData(piece, { ...options, size, ratio }), { pixelRatio: ratio });
  }));
}
