// Shared by every renderer. No dependencies.
// Icon data: [name, [[kind, opacity, d], ...], corner, mirror?]. Kind 's' is a live stroke, 'f' a fill.
// Logo data: [slug, title, hex, d].
const SHARE = { ne: 'hi', mr: 'hi', as: 'bn', prs: 'fa', az: 'tr' };
export const isLogo = (x) => Array.isArray(x) && typeof x[1] === 'string';

/** An icon that changes with the language. Pass it anywhere an icon goes. */
export const localized = (icon, byLang) => ({ icon, byLang });
export function resolve(icon, lang) {
  if (Array.isArray(icon)) return icon;
  if (!icon || !icon.icon) throw new Error('montro: "icon" is missing. Import one, for example: import { AgentIcon } from "@tanziro/montro/line"');
  const full = String(lang || '').toLowerCase(), base = full.split(/[-_]/)[0], m = icon.byLang || {};
  return m[full] || m[base] || m[SHARE[base]] || icon.icon;
}

const a11y = (label) => (label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' });
const num = (v) => (typeof v === 'number' ? v : /^\d+(\.\d+)?(px)?$/.test(v) ? parseFloat(v) : NaN);

/** One description of the SVG: its attributes and its paths. Renderers only turn this into elements. */
export function draw(input, { size = 24, strokeWidth = 1.5, absoluteStroke = false, color = 'currentColor', label, mirror, lang } = {}) {
  const [name, layers, corner, turns] = resolve(input, lang), sharp = corner === 'sharp';
  const px = num(size), fixed = absoluteStroke && px > 0, width = fixed ? Math.round((strokeWidth * 24e3) / px) / 1e3 : strokeWidth;
  const paths = layers.map(([kind, opacity, d]) => ({
    d,
    ...(kind === 's'
      ? { fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linejoin': sharp ? 'miter' : 'round', ...(sharp ? {} : { 'stroke-linecap': 'round' }), ...(absoluteStroke && !fixed ? { 'vector-effect': 'non-scaling-stroke' } : {}) }
      : { fill: color }),
    ...(opacity < 1 ? { opacity } : {}),
  }));
  return {
    name, paths, flip: mirror === true,
    svg: { xmlns: 'http://www.w3.org/2000/svg', width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'data-icon': name, ...(turns && mirror === undefined ? { 'data-mirror': '' } : {}), ...a11y(label) },
  };
}

/** Logos keep their shape. Only size, colour and an optional tile change. color="brand" uses the owner's colour. */
export function drawLogo([slug, title, hex, d], { size = 24, color = 'currentColor', tile = false, label = title } = {}) {
  const fill = color === 'brand' ? '#' + hex : color;
  return {
    name: slug, tile, mark: { d, fill },
    frame: { x: .5, y: .5, width: 23, height: 23, rx: 6, fill: typeof tile === 'string' ? tile : 'none', stroke: 'currentColor', 'stroke-opacity': .16, 'stroke-width': .75 },
    svg: { xmlns: 'http://www.w3.org/2000/svg', width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'data-logo': slug, ...a11y(label) },
  };
}
export const FLIP = 'matrix(-1 0 0 1 24 0)', INSET = 'translate(6 6) scale(.5)';

// Names other libraries use for the same options, so components made for a migration keep working.
export function fromOther({ absoluteStrokeWidth, weight, title, mirrored, stroke, ...p }) {
  if (absoluteStrokeWidth !== undefined) p.absoluteStroke = absoluteStrokeWidth;
  if (title !== undefined && p.label === undefined) p.label = title;
  if (mirrored !== undefined && p.mirror === undefined) p.mirror = mirrored;
  if (typeof stroke === 'number' && p.strokeWidth === undefined) p.strokeWidth = stroke; else if (typeof stroke === 'string') p.color = stroke;
  if (p.strokeWidth === undefined && WEIGHT[weight]) p.strokeWidth = WEIGHT[weight];
  if (typeof p.strokeWidth === 'string') p.strokeWidth = parseFloat(p.strokeWidth);
  return [p, weight];
}
const WEIGHT = { thin: .75, light: 1, bold: 2.25 };
