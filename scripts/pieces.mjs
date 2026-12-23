// Turns a list of parts into a small 3D object seen from above. Every part has a colour and a height. Higher parts get a wider edge and throw a longer shadow on what is below.
// The light comes from the front, so an object that turns to its heading still looks right.
//   part = <colour>[height 0 to 5][+ ++ - --][flags][~width][*n,dx,dy] <shape> <args>
//   colour  C the object's own colour, which people can change. The rest are fixed, see PAINT.
//   height  0 is painted on, 5 is a tower.  flags  x also mirrored left to right, o a dome, t a tube along the way it faces
//   ~width  draws an open line as a bar of that width.   *n,dx,dy repeats the part.   %.5 makes it see-through.   shapes as in scripts/parse.mjs
// A layer is [kind, opacity, d, fill]: 'u' the shadow on the ground, 'c' the object's own colour, 'p' any other paint.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import * as G from './geometry.mjs'; import { parseElement, subsOf } from './parse.mjs'; import { CK } from './compile.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PAINT = { K: '#2B2E35', G: '#34414F', W: '#F5F6F8', S: '#B7BDC7', D: '#6D7582', V: '#D9DCE1', A: '#F2B33D', Y: '#FFE28C', R: '#DB5048', B: '#4C7BE8', T: '#35A79E', E: '#46A66C', L: '#63AE6C', N: '#C69C6D', M: '#BF6A55', P: '#8576EA', Q: '#86BBDC', O: '#E2D4B8', H: '#40352F' };
export const COLORS = { blue: '#4C7BE8', sky: '#58A6E0', teal: '#35A79E', green: '#46A66C', amber: '#F2B33D', orange: '#EC8445', red: '#DB5048', pink: '#E0709A', violet: '#8576EA', white: '#F5F6F8', silver: '#C9CED6', slate: '#66707F', ink: '#343841', wood: '#C69C6D', brick: '#BF6A55', sand: '#E2D4B8', leaf: '#63AE6C' };
const P = (d) => CK.Path.MakeFromSVGString(d), dOf = (p) => { const s = p && p.toSVGString(); return s ? G.compact(G.refit(G.orient(G.parsePath(s)))) : ''; };
const op = (a, b, o) => { if (!a || !b) return o === CK.PathOp.Union ? a || b : o === CK.PathOp.Difference ? a : null; for (let i = 0; i < 10; i++) { const k = i * .003, q = i ? P(G.toD(G.place(G.parsePath(b.toSVGString()), k, -k / 2))) : b, r = a._makeCombined(q, o); if (r) return r; } throw new Error('path op failed'); };
const uni = (a, b) => op(a, b, CK.PathOp.Union), sub = (a, b) => op(a, b, CK.PathOp.Difference), and = (a, b) => op(a, b, CK.PathOp.Intersect), empty = (p) => !p || !p.toSVGString() || /^\s*$/.test(p.toSVGString());
const stroke = (p, w) => { const s = p.makeStroked({ width: w, cap: CK.StrokeCap.Round, join: CK.StrokeJoin.Round, miter_limit: 4, precision: 8 }); return s ? s._makeSimplified() || s : null; };
const grow = (p, w) => (w > 0 ? uni(p, stroke(p, 2 * w)) : p), shrink = (p, w) => { const s = stroke(p, 2 * w); return s ? sub(p, s) : p; }, move = (p, x, y) => p.makeTransformed ? p.makeTransformed([1, 0, x, 0, 1, y, 0, 0, 1]) : P(G.toD(G.place(G.parsePath(p.toSVGString()), x, y)));
const small = (p) => { if (empty(p)) return true; const b = p.getBounds(); return (b[2] - b[0]) * (b[3] - b[1]) < .02; };

export function parsePart(src) {
  const m = src.trim().match(/^([A-Z])(\d)?(\+\+|\+|--|-)?([xot]*)((?:~[\d.]+|%[\d.]+|\*\d+,-?[\d.]+,-?[\d.]+|x)*)\s+(.*)$/s); if (!m) throw new Error(`cannot read part: "${src.trim()}"`);
  const [, ink, h = '0', tone = '', flag, more, shape] = m, flags = flag + (more.includes('x') ? 'x' : ''), width = more.match(/~([\d.]+)/)?.[1], op = more.match(/%([\d.]+)/)?.[1], [n, dx, dy] = more.match(/\*([^~%x]+)/)?.[1].split(',') || [1, 0, 0]; if (ink !== 'C' && !PAINT[ink]) throw new Error('no colour ' + ink);
  return { ink, tone, h: +h, mirror: flags.includes('x'), dome: flags.includes('o'), tube: flags.includes('t'), width: +width || 0, n: +n, dx: +dx, dy: +dy, opacity: +op || 1, el: parseElement('b ' + shape) };
}
const EDGE = [0, .42, .62, .85, 1.1, 1.35], CAST = [0, .45, .8, 1.25, 1.8, 2.6], TONE = { '+': ['#fff', .28], '++': ['#fff', .55], '-': ['#000', .14], '--': ['#000', .3] };

export function build(parts, { fit = 1 } = {}) {
  const out = [], put = (kind, o, p, fill) => { if (small(p)) return; const d = dOf(p); if (!d) return; out.push(fill && kind !== 'c' ? [kind, o, d, fill] : [kind, o, d]); };
  let body = null, top = 0; const list = [];
  for (const q of parts) {
    let subs = subsOf(q.el); if (q.n > 1) subs = Array.from({ length: q.n }, (_, i) => G.place(subs, q.dx * i, q.dy * i)).flat(); if (q.mirror) subs = subs.concat(G.mapSubs(subs, (x, y) => [32 - x, y]));
    if (fit !== 1) subs = G.place(subs, 16 - 16 * fit, 16 - 16 * fit, fit); let p = P(G.toD(subs)); if (q.width) p = stroke(p, q.width * fit); else p = p._makeSimplified() || p; list.push({ ...q, p }); if (q.h) { body = uni(body, p); top = Math.max(top, q.h); }
  }
  // The shadow on the ground: soft, made of five steps, and longer under tall things.
  const c = CAST[Math.min(5, top)] * fit; for (const [k, o] of [[1, .03], [.78, .035], [.56, .045], [.34, .055], [.14, .07]]) put('u', o, grow(body, (.5 + c * .7) * k), '#000');
  let below = null;
  for (const { p, ink, tone, h, dome, tube, opacity } of list) {
    const kind = ink === 'C' ? 'c' : 'p', fill = PAINT[ink], s = CAST[h] * fit, e = EDGE[h] * fit;
    if (h && below) { const far = and(grow(move(p, 0, s * .45), s * .5), below), near = and(grow(move(p, 0, s * .2), s * .2), below); put('p', .1, sub(far, p), '#000'); put('p', .14, sub(near, p), '#000'); }
    put(kind, opacity, p, fill); if (TONE[tone]) put('p', TONE[tone][1], p, TONE[tone][0]);
    const b = p.getBounds(), w = b[2] - b[0], t = b[3] - b[1], m = Math.min(w, t);
    if (dome) { put('p', .12, sub(p, shrink(p, m * .07)), '#000'); for (const [k, o] of [[.14, .14], [.25, .16], [.37, .22]]) put('p', o, move(shrink(p, m * k), 0, -m * k * .42), '#fff'); }
    else if (tube) { const band = (k) => { const g = P(G.toD(G.rectSubs(b[0] + w * k, b[1] - 1, w * (1 - 2 * k), t + 2, 0))); return and(shrink(p, e * .8), g); }; put('p', .16, sub(p, shrink(p, e * .8)), '#000'); for (const [k, o] of [[.12, .12], [.26, .14], [.4, .2]]) put('p', o, band(k), '#fff'); }
    else if (h) { const inner = shrink(p, Math.min(e, m * .22)); put('p', .13, sub(p, inner), '#000'); put('p', .16, sub(p, uni(move(p, 0, -e * 1.05), inner)), '#000'); put('p', .5, sub(sub(inner, move(inner, 0, Math.min(.5 * fit, m * .12))), null), '#fff'); }
    if (h) below = uni(below, p); else if (!below) below = p;
  }
  return out;
}

/** Reads pieces/*.txt. One object per line:  name colour: tags | part; part; ...     # id | Title | Blurb  starts a group.
 *  !as:trash among the tags names the Montro icon to show in lists, when it is not the one with the same name. */
export function readPieces(dir = path.join(root, 'pieces')) {
  const groups = [], pieces = [];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort()) fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/).forEach((line, n) => {
    const L = line.trim(), at = `${f}:${n + 1}`; if (!L || L.startsWith('//')) return; if (L[0] === '#') { const [id, title, blurb] = L.slice(1).split('|').map((s) => s.trim()); groups.push({ id, title, blurb }); return; }
    const m = L.match(/^([a-z0-9-]+) ([a-z]+):\s*([^|]*)\|(.*)$/); if (!m) throw new Error(`${at} cannot read line: ${L.slice(0, 80)}`); if (!COLORS[m[2]]) throw new Error(`${at} no colour called ${m[2]}. Use ${Object.keys(COLORS).join(', ')}`); if (pieces.some((p) => p.name === m[1])) throw new Error(`${at} duplicate piece ${m[1]}`);
    const words = m[3].trim().split(/\s+/).filter(Boolean); try { pieces.push({ name: m[1], color: COLORS[m[2]], group: groups.at(-1).id, tags: words.filter((w) => w[0] !== '!'), icon: words.find((w) => w.startsWith('!as:'))?.slice(4), parts: m[4].split(';').filter((s) => s.trim()).map(parsePart) }); } catch (e) { throw new Error(`${at} ${m[1]}: ${e.message}`); }
  });
  return { groups, pieces };
}
export const PIECE = 32, FIT = .9, drawPiece = (p) => build(p.parts, { fit: FIT });
