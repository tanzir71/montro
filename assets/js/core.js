// Shared by every renderer. No dependencies.
// Icon data: [name, [[kind, opacity, d], ...], corner, mirror?, box?]. Kind 's' is a live stroke, 'f' a fill, 'a' a fill in the accent colour.
// Pieces add 'c' a fill in the piece's own colour, 'p' a fixed paint and 'u' the shadow under it. Paint is the fourth value, and the piece's own colour is the sixth value of the icon.
// Box is the size of the canvas: 24 for icons, 32 for pieces, 96 for diagrams.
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

/** A grey as light as the paint looks, soft enough to stand behind a piece in colour. The dark version is for dark screens. */
export function hush(paint, dark) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(paint), n = m ? (m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]).match(/../g).map((x) => parseInt(x, 16) / 255) : [.6, .6, .6], l = .3 * n[0] + .59 * n[1] + .11 * n[2];
  return '#' + (dark ? [[40, 43, 48], [112, 118, 127]] : [[158, 164, 173], [255, 255, 255]]).reduce((a, b) => a.map((v, i) => v + (b[i] - v) * l)).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}
/** One description of the SVG: its attributes and its paths. Renderers only turn this into elements. A default size is meant for icons, so pieces and diagrams ignore it. */
export function draw(input, options = {}, defaults = {}) {
  const [name, layers, corner, turns, box = 24, own] = resolve(input, options.lang ?? defaults.lang), sharp = corner === 'sharp', icon = box === 24;
  const { size = box, strokeWidth = 1.5, absoluteStroke = false, color = own || 'currentColor', accent = color, heading = 0, shadow = true, quiet = false, label, mirror } = { ...defaults, ...(icon ? {} : { size: undefined }), ...(own ? { color: undefined } : {}), ...options };
  const px = num(size), fixed = absoluteStroke && px > 0, tone = own && quiet ? (c) => hush(c, quiet === 'dark') : (c) => c, width = fixed ? Math.round((strokeWidth * box * 1e3) / px) / 1e3 : strokeWidth;
  // The light stays where it is when a piece turns, so its shadow always falls down the page.
  const a = (heading * Math.PI) / 180, fall = `translate(${Math.round(70 * Math.sin(a)) / 100} ${Math.round(70 * Math.cos(a)) / 100})`;
  const paths = (shadow ? layers : layers.filter(([k]) => k !== 'u')).map(([kind, opacity, d, paint]) => ({
    d,
    ...(kind === 's'
      ? { fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linejoin': sharp ? 'miter' : 'round', ...(sharp ? {} : { 'stroke-linecap': 'round' }), ...(absoluteStroke && !fixed ? { 'vector-effect': 'non-scaling-stroke' } : {}) }
      : { fill: kind === 'a' ? accent : kind === 'u' ? paint : tone(paint || color), ...(kind === 'u' ? { transform: fall } : {}) }),
    ...(opacity < 1 ? { opacity } : {}),
  }));
  return {
    name, paths, turn: [heading ? `rotate(${heading} ${box / 2} ${box / 2})` : '', mirror === true ? `matrix(-1 0 0 1 ${box} 0)` : ''].filter(Boolean).join(' '),
    svg: { xmlns: 'http://www.w3.org/2000/svg', width: size, height: size, viewBox: `0 0 ${box} ${box}`, fill: 'none', [icon ? 'data-icon' : box === 32 ? 'data-piece' : 'data-diagram']: name, ...(turns && mirror === undefined ? { 'data-mirror': '' } : {}), ...a11y(label) },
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
export const INSET = 'translate(6 6) scale(.5)';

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
