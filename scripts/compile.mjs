// Turns one parsed icon into layers for every style. A layer is [type, opacity, d]; type is 's' stroke or 'f' fill.
import { createRequire } from 'node:module'; import path from 'node:path';
import * as G from './geometry.mjs'; import { subsOf } from './parse.mjs';
const require = createRequire(import.meta.url);
const ckPath = require.resolve('canvaskit-wasm/bin/canvaskit.js');
export const CK = await require(ckPath)({ locateFile: (f) => path.join(path.dirname(ckPath), f) });

export const FAMILIES = { rounded: { corner: 1, cap: 'round', join: 'round' }, standard: { corner: .5, cap: 'round', join: 'round' }, sharp: { corner: 0, cap: 'butt', join: 'miter' } };
export const STYLES = ['line', 'duotone', 'twotone', 'bulk', 'solid'];
export const STROKE = 1.5, SOLID_STROKE = 2, GAP = 1.4, PALE = .4, TINT = .18;

const Cap = { round: CK.StrokeCap.Round, butt: CK.StrokeCap.Butt, square: CK.StrokeCap.Square }, Join = { round: CK.StrokeJoin.Round, miter: CK.StrokeJoin.Miter };
const raw = (p) => G.toD(G.orient(G.parsePath(p.toSVGString())));
const P = (d) => CK.Path.MakeFromSVGString(d);
const op = (a, b, o) => { if (!a) return o === CK.PathOp.Union ? b : null; if (!b) return a; let r = a._makeCombined(b, o);
  // Skia gives up on some exactly coincident curves; a nudge too small to see gets it through.
  for (let i = 1; !r && i < 12; i++) { const k = i * .004; r = P(G.toD(G.place(G.parsePath(raw(a)), 0, 0)))._makeCombined(P(G.toD(G.place(G.parsePath(raw(b)), k, -k / 2))), o); }
  if (!r) throw new Error('path op failed'); return r; };
const uni = (a, b) => op(a, b, CK.PathOp.Union), sub = (a, b) => op(a, b, CK.PathOp.Difference);
const outline = (d, w, fam) => { const p = P(d); const s = p.makeStroked({ width: w, cap: Cap[fam.cap], join: Join[fam.join], miter_limit: 4, precision: 4 }); return s._makeSimplified() || s; };
const dOf = (p) => { if (!p) return ''; const s = p.toSVGString(); return s ? G.compact(G.refit(G.orient(G.parsePath(s)))) : ''; };

function geometry(el, fam) {
  const full = subsOf(el, fam.corner);
  let line = full; for (const k of el.keep || []) line = G.clip(line, k);
  let area = null;
  const closed = full.some((s) => s.closed) || el.shape === 'o' || el.shape === 'q';
  const fillD = G.toD(full);
  return { el, line, lineD: G.toD(line), fillD, closed, dot: el.shape === 'o' || el.shape === 'q', cutD: el.cutD };
}
const shapeFill = (g) => { let p = P(g.fillD); p = p._makeSimplified() || p; if (g.cutD) p = sub(p, P(g.cutD)); return p; };
const shapeBody = (g, fam, w = STROKE) => { if (g.dot) return w > STROKE ? uni(shapeFill(g), outline(g.fillD, w - STROKE, fam)) : shapeFill(g); let p = P(g.fillD); p = uni(p._makeSimplified() || p, outline(g.fillD, w, fam)); if (g.cutD) p = sub(p, P(g.cutD)); return p; };
const mark = (g, fam, w) => g.dot ? shapeFill(g) : g.lineD ? outline(g.lineD, w, 'dk'.includes(g.el.role) && fam.cap === 'butt' ? { ...fam, cap: 'square' } : fam) : null;
const halfKeep = (x) => x <= 12; // used when an icon has a single shape and needs two tones

const tidy = (o) => { for (const k in o) o[k] = o[k].map(([t, a, d]) => [t, a, G.compact(G.parsePath(d))]); return o; };
export function compile(icon, familyName) { try { return tidy(compileIcon(icon, familyName)); } catch (e) { throw new Error(`${icon.name} (${familyName}): ${e.message}`); } }
function compileIcon(icon, familyName) {
  if (icon.flags && icon.flags.includes('flat')) { const { flags, ...plain } = icon, o = compileIcon(plain, familyName); return { line: o.line, duotone: o.line, twotone: o.line, bulk: o.solid, solid: o.solid }; }
  const fam = FAMILIES[familyName]; const gs = icon.els.map((e) => geometry(e, fam)).filter((g) => g.lineD || g.fillD);
  const strokes = gs.filter((g) => !g.dot && g.lineD), dots = gs.filter((g) => g.dot);
  const join = (a) => a.map((g) => g.lineD).join(''), jf = (a) => a.map((g) => g.fillD).join('');
  const out = {};
  const pack = (l) => l.filter((x) => x[2]);
  out.line = pack([['s', 1, join(strokes)], ['f', 1, jf(dots)]]);

  const bodies = gs.filter((g) => 'bB'.includes(g.el.role) && g.closed && !g.dot);
  // bodies minus holes, used for the tint and the pale layer
  let area = null; for (const g of gs) { if (bodies.includes(g)) area = uni(area, shapeFill(g)); else if (g.el.role === 'h') area = sub(area, shapeFill(g)); }
  out.duotone = pack([['f', TINT, area ? dOf(area) : ''], ...out.line]);

  // two tone
  let first, second; const flagged = gs.filter((g) => g.el.secondary);
  if (flagged.length && flagged.length < gs.length) { second = flagged; first = gs.filter((g) => !g.el.secondary); }
  else if (gs.length > 1) { const main = gs.filter((g) => 'bB'.includes(g.el.role)); if (main.length && main.length < gs.length) { first = main; second = gs.filter((g) => !main.includes(g)); } else { first = [gs[0]]; second = gs.slice(1); } }
  if (first) out.twotone = pack([['s', PALE, join(second.filter((g) => !g.dot))], ['f', PALE, jf(second.filter((g) => g.dot))], ['s', 1, join(first.filter((g) => !g.dot))], ['f', 1, jf(first.filter((g) => g.dot))]]);
  else { const g = gs[0]; const l = G.toD(G.clip(g.line, halfKeep)), r = G.toD(G.clip(g.line, (x) => !halfKeep(x))); out.twotone = pack([['s', PALE, r], ['s', 1, l]]); }

  // solid
  let S = null, body = null; // body: the solid mass before details are cut, so crossing cuts stay cut
  for (const g of gs) {
    const { role } = g.el;
    if (role === 'b' && g.closed) { S = uni(S, shapeBody(g, fam)); if (!g.dot) body = uni(body, shapeBody(g, fam)); }
    else if (role === 'B' && g.closed) { const f = shapeBody(g, fam); const halo = shapeBody(g, fam, STROKE + 2 * GAP); S = uni(sub(S, halo), f); body = uni(sub(body, halo), f); }
    else if (role === 'l' || role === 'b' || role === 'B') S = uni(S, mark(g, fam, g.el.sw || SOLID_STROKE));
    else if (role === 'g') { const h = g.dot ? outline(g.fillD, 2 * GAP, fam) : outline(g.lineD, SOLID_STROKE + 2 * GAP, FAMILIES.rounded); S = uni(sub(S, g.dot ? uni(h, shapeFill(g)) : h), mark(g, fam, SOLID_STROKE)); }
    else if (role === 'h') { S = sub(S, shapeFill(g)); body = sub(body, shapeFill(g)); }
    else { // d or k: cut where it sits on the body, keep where it runs outside
      const m = role === 'k' && g.closed ? shapeBody(g, fam) : mark(g, fam, STROKE); if (!m) continue;
      S = uni(sub(S, m), body ? sub(m, body) : m);
    }
  }
  out.solid = pack([['f', 1, dOf(S)]]);

  // bulk: pale bodies, strong marks
  const marks = gs.filter((g) => !bodies.includes(g) && g.el.role !== 'h');
  if (bodies.length && marks.length) {
    let F = null; for (const g of marks) F = uni(F, g.el.role === 'k' && g.closed ? shapeBody(g, fam) : mark(g, fam, 'lg'.includes(g.el.role) ? g.el.sw || SOLID_STROKE : STROKE + .25));
    let A = null; for (const g of gs) { if (bodies.includes(g)) A = uni(A, shapeBody(g, fam)); else if (g.el.role === 'h') A = sub(A, shapeFill(g)); }
    out.bulk = pack([['f', PALE, dOf(sub(A, F))], ['f', 1, dOf(F)]]);
  } else if (bodies.length > 1) {
    const front = bodies[bodies.length - 1]; const F = shapeBody(front, fam); let A = null; for (const g of bodies.slice(0, -1)) A = uni(A, shapeBody(g, fam)); for (const g of gs) if (g.el.role === 'h') A = sub(A, shapeFill(g));
    out.bulk = pack([['f', PALE, dOf(sub(A, F))], ['f', 1, dOf(F)]]);
  } else if (bodies.length) {
    const half = P('M-2 -2H12V26H-2Z'); out.bulk = pack([['f', PALE, dOf(sub(S, half))], ['f', 1, dOf(op(S, half, CK.PathOp.Intersect))]]);
  } else {
    const sec = second && second.length ? second : [], pri = first || gs; let A = null, F = null;
    for (const g of pri) F = uni(F, mark(g, fam, g.el.sw || SOLID_STROKE)); for (const g of sec) A = uni(A, mark(g, fam, g.el.sw || SOLID_STROKE));
    if (!A) { const half = P('M-2 -2H12V26H-2Z'); out.bulk = pack([['f', PALE, dOf(sub(F, half))], ['f', 1, dOf(op(F, half, CK.PathOp.Intersect))]]); }
    else out.bulk = pack([['f', PALE, dOf(sub(A, F))], ['f', 1, dOf(F)]]);
  }
  return out;
}

export function svg(layers, familyName, { size = 24, color = 'currentColor', stroke = STROKE, attrs = '' } = {}) {
  const fam = FAMILIES[familyName];
  const body = layers.map(([t, o, d]) => t === 's'
    ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${stroke}"${fam.cap === 'round' ? ' stroke-linecap="round"' : ''} stroke-linejoin="${fam.join}"${o < 1 ? ` opacity="${o}"` : ''}/>`
    : `<path d="${d}" fill="${color}"${o < 1 ? ` opacity="${o}"` : ''}/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"${attrs}>${body}</svg>`;
}
