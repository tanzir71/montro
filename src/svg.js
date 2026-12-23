import { draw, drawLogo, isLogo, INSET } from './core.js';
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const attrs = (o) => Object.entries(o).map(([k, v]) => (v === '' ? ` ${k}=""` : ` ${k}="${esc(v)}"`)).join('');
const path = (p) => `<path${attrs(p)}/>`;

/** An icon, a piece, a diagram or a logo as an SVG string. Works anywhere JavaScript runs. */
export function toSvg(input, { attributes = {}, ...options } = {}) {
  if (isLogo(input)) { const l = drawLogo(input, options), m = path(l.mark); return `<svg${attrs({ ...l.svg, ...attributes })}>${l.tile ? `<rect${attrs(l.frame)}/><g transform="${INSET}">${m}</g>` : m}</svg>`; }
  const i = draw(input, options), body = i.paths.map(path).join('');
  return `<svg${attrs({ ...i.svg, ...attributes })}>${i.turn ? `<g transform="${i.turn}">${body}</g>` : body}</svg>`;
}
/** The same, ready for an img src or a CSS url(). Give it a color: currentColor does not reach inside. */
export const toDataUri = (input, options) => 'data:image/svg+xml,' + encodeURIComponent(toSvg(input, options)).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%22/g, "'");
