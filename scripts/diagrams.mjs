// Reads diagrams/*.txt and draws them. A diagram is a 96 by 96 picture made with the same 1.5 px line as the icons, often from the icons themselves.
// One diagram per line:  name: tags | what it shows | element; element; ...      # id | Title | Blurb  starts a group.
// element = [marks] <role> <shape> <args>, as in scripts/parse.mjs, or  [marks] i <icon> <centre x> <centre y> [scale], which places an icon and keeps the line at 1.5.
// marks:  ^ in front, clears what is behind it   : dashed, for something that waits or is made up   > arrow at the end   < arrow at the start   * the accent, where the work is now
// !flow among the tags turns the whole diagram on right-to-left pages.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import * as G from './geometry.mjs'; import { parseElement, subsOf, readMasters } from './parse.mjs'; import { CK, FAMILIES, STROKE, TINT } from './compile.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BOX = 96, DIAGRAM_STYLES = ['line', 'duotone'], CLEAR = 1.6, ACCENT = .42, DASH = { round: [1.4, 3.1], butt: [2.7, 2.3] }, HEAD = 3.3;
const P = (d) => CK.Path.MakeFromSVGString(d), dOf = (p) => { const s = p && p.toSVGString(); return s ? G.compact(G.refit(G.orient(G.parsePath(s)))) : ''; };
const op = (a, b, o) => { const r = a._makeCombined(b, o); if (!r) throw new Error('path op failed'); return r; }, uni = (a, b) => (a && b ? op(a, b, CK.PathOp.Union) : a || b), sub = (a, b) => (a && b ? op(a, b, CK.PathOp.Difference) : a);

export function readDiagrams(dir = path.join(root, 'diagrams')) {
  const { icons } = readMasters(path.join(root, 'masters')), groups = [], list = [];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort()) fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/).forEach((line, n) => {
    const L = line.trim(); if (!L || L.startsWith('//')) return; if (L[0] === '#') { const [id, title, blurb] = L.slice(1).split('|').map((s) => s.trim()); groups.push({ id, title, blurb }); return; }
    const at = `${f}:${n + 1}`, m = L.match(/^([a-z0-9-]+):\s*([^|]*)\|([^|]*)\|(.*)$/); if (!m) throw new Error(`${at} cannot read line: ${L.slice(0, 80)}`); if (list.some((d) => d.name === m[1])) throw new Error(`${at} duplicate diagram ${m[1]}`);
    const words = m[2].trim().split(/\s+/).filter(Boolean);
    try { list.push({ name: m[1], group: groups.at(-1).id, tags: words.filter((w) => w[0] !== '!'), flow: words.includes('!flow'), use: m[3].trim(), parts: m[4].split(';').filter((s) => s.trim()).map((s) => part(s, icons)) }); } catch (e) { throw new Error(`${at} ${m[1]}: ${e.message}`); }
  });
  return { groups, diagrams: list };
}
function part(src, icons) {
  const [, marks, rest] = src.trim().match(/^([\^:><*]*)\s*(.*)$/s), has = (c) => marks.includes(c), base = { front: has('^'), dash: has(':'), end: has('>'), start: has('<'), accent: has('*') }, ic = rest.match(/^i\s+([a-z0-9-]+)\s+(.*)$/);
  if (!ic) return { ...base, els: [parseElement(rest)] };
  const icon = icons.get(ic[1]); if (!icon) throw new Error('no icon called ' + ic[1]); const [x, y, k = 1] = ic[2].trim().split(/\s+/).map(Number); if (Number.isNaN(x + y + k)) throw new Error('bad place for ' + ic[1]);
  return { ...base, icon: ic[1], place: [x - 12 * k, y - 12 * k, k], els: icon.els };
}

// Lines as [point, segment] pieces with their length, for dashes and arrow heads.
const pt = (p, g, t) => { if (g[0] === 'L') return [p[0] + (g[1] - p[0]) * t, p[1] + (g[2] - p[1]) * t]; const u = 1 - t, f = (a, b, c, d) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; return [f(p[0], g[1], g[3], g[5]), f(p[1], g[2], g[4], g[6])]; };
const endOf = (g) => (g[0] === 'L' ? [g[1], g[2]] : [g[5], g[6]]), gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const slice = (p, g, a, b) => { if (g[0] === 'L') return { start: pt(p, g, a), seg: ['L', ...pt(p, g, b)] }; const mix = (q, r, t) => [q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t], cut = (c, t) => { const ab = mix(c[0], c[1], t), bc = mix(c[1], c[2], t), cd = mix(c[2], c[3], t), x = mix(ab, bc, t), y = mix(bc, cd, t), m = mix(x, y, t); return [[c[0], ab, x, m], [m, y, cd, c[3]]]; }; let c = [p, [g[1], g[2]], [g[3], g[4]], [g[5], g[6]]]; if (b < 1) c = cut(c, b)[0]; if (a > 0) c = cut(c, a / b)[1]; return { start: c[0], seg: ['C', ...c[1], ...c[2], ...c[3]] }; };
const segsOf = (s) => (s.closed && gap(endOf(s.segs.at(-1)), s.start) > 1e-6 ? [...s.segs, ['L', ...s.start]] : s.segs);
function dashed(subs, cap) {
  const out = []; for (const s of subs) {
    const N = 24, segs = segsOf(s); let p = s.start; const T = segs.map((g) => { const l = [0]; let q = p; for (let i = 1; i <= N; i++) { const r = pt(p, g, i / N); l.push(l[i - 1] + gap(q, r)); q = r; } const x = { p, g, l, L: l[N] }; p = endOf(g); return x; }), L = T.reduce((a, x) => a + x.L, 0);
    const [on, off] = DASH[cap], n = s.closed ? Math.max(3, Math.round(L / (on + off))) : Math.max(2, Math.round((L + off) / (on + off))), step = s.closed ? L / n : (L - on) / (n - 1), tAt = (x, d) => { let i = 1; while (i < N && x.l[i] < d) i++; const a = x.l[i - 1], b = x.l[i]; return (i - 1 + (b > a ? (d - a) / (b - a) : 0)) / N; };
    for (let k = 0; k < n; k++) { let a = k * step, b = a + on, at = 0, cur = null; for (const x of T) { const lo = Math.max(a, at), hi = Math.min(b, at + x.L); if (hi - lo > 1e-4) { const c = slice(x.p, x.g, lo - at < 1e-6 ? 0 : tAt(x, lo - at), hi - at > x.L - 1e-6 ? 1 : tAt(x, hi - at)); if (!cur) { cur = { closed: false, start: c.start, segs: [] }; out.push(cur); } cur.segs.push(c.seg); } at += x.L; } }
  } return out;
}
const head = (tip, from) => { const a = Math.atan2(tip[1] - from[1], tip[0] - from[0]), w = (d) => [tip[0] - HEAD * Math.cos(a + d), tip[1] - HEAD * Math.sin(a + d)], q = Math.PI / 4.3; return { closed: false, start: w(q), segs: [['L', ...tip], ['L', ...w(-q)]] }; };
const heads = (subs, end, start) => { const o = [], a = subs[0], z = subs.at(-1); if (end) { const g = z.segs.at(-1), p = z.segs.length > 1 ? endOf(z.segs.at(-2)) : z.start; o.push(head(endOf(g), pt(p, g, .9))); } if (start) o.push(head(a.start, pt(a.start, a.segs[0], .1))); return o; };

export function drawDiagram(d, family) {
  const fam = FAMILIES[family], prims = [], stroke = (dd, w) => { const s = P(dd).makeStroked({ width: w, cap: CK.StrokeCap.Round, join: CK.StrokeJoin.Round, miter_limit: 4, precision: 4 }); return s._makeSimplified() || s; };
  for (const p of d.parts) {
    const mine = p.els.map((el) => { let s = subsOf(el, fam.corner); if (p.place) s = G.place(s, ...p.place); const dot = el.shape === 'o' || el.shape === 'q', closed = dot || s.some((x) => x.closed), body = 'bB'.includes(el.role) && closed && !dot; return { role: el.role, dot, body, accent: p.accent, whole: s, line: dot ? [] : p.dash ? dashed(s, fam.cap) : s, extra: dot ? [] : heads(s, p.end, p.start), area: body || dot || el.role === 'h' ? (() => { const a = P(G.toD(s)); return a._makeSimplified() || a; })() : null }; });
    if (p.front) { // clear a margin around this part from everything drawn so far
      let z = null; for (const m of mine) { if (m.role === 'h') continue; if (m.area) z = uni(z, m.area); const l = G.toD([...m.whole, ...m.extra]); if (l) z = uni(z, stroke(l, (m.dot ? 0 : STROKE) + 2 * CLEAR)); }
      const out = (x, y) => !z.contains(x, y), wide = uni(z, stroke(z.toSVGString(), STROKE)), clear = (x, y) => !wide.contains(x, y);
      for (const q of prims) { if (q.line.length) q.line = G.clip(q.line, clear); if (q.extra.length) q.extra = G.clip(q.extra, clear); if (q.area && q.role !== 'h') q.area = sub(q.area, z); }
    }
    prims.push(...mine);
  }
  const ink = G.compact(prims.flatMap((q) => [...q.line, ...q.extra])), marks = (acc) => { let a = null; for (const q of prims) if (q.dot && q.accent === acc) a = uni(a, q.area); return dOf(a); };
  let plain = null, hot = null; for (const q of prims) { if (q.role === 'h') { plain = sub(plain, q.area); hot = sub(hot, q.area); } else if (q.body) { if (q.accent) { plain = sub(plain, q.area); hot = uni(hot, q.area); } else { hot = sub(hot, q.area); plain = uni(plain, q.area); } } }
  const line = [['s', 1, ink], ['f', 1, marks(false)], ['a', 1, marks(true)]].filter((x) => x[2]);
  return { line, duotone: [['f', TINT, dOf(plain)], ['a', ACCENT, dOf(hot)]].filter((x) => x[2]).concat(line) };
}
export const diagramSvg = (layers, family, { size = BOX, color = 'currentColor', accent = color, attrs = '' } = {}) => { const f = FAMILIES[family]; return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${BOX} ${BOX}" fill="none"${attrs}>${layers.map(([t, o, d]) => (t === 's' ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${STROKE}"${f.cap === 'round' ? ' stroke-linecap="round"' : ''} stroke-linejoin="${f.join}"/>` : `<path d="${d}" fill="${t === 'a' ? accent : color}"${o < 1 ? ` opacity="${o}"` : ''}/>`)).join('')}</svg>`; };
