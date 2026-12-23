// Small geometry kernel: shapes -> segments -> SVG path data, plus centre-line clipping.
// A path is { subs: [ { closed, pts:[ [x,y], ... segs ] } ] } where a seg is ['L',x,y] or ['C',x1,y1,x2,y2,x,y].

export const r2 = (n) => {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? 0 : v;
};
const K = 0.5522847498;

export function rectSubs(x, y, w, h, rad = 0) {
  const r = Math.max(0, Math.min(rad, w / 2, h / 2));
  if (r === 0) return [{ closed: true, start: [x, y], segs: [['L', x + w, y], ['L', x + w, y + h], ['L', x, y + h]] }];
  const c = r * (1 - K);
  const X = x + w, Y = y + h;
  const segs = [];
  const line = (a, b, px, py) => { if (Math.hypot(a - px, b - py) > 1e-6) segs.push(['L', a, b]); };
  let p = [x + r, y];
  line(X - r, y, ...p); segs.push(['C', X - c, y, X, y + c, X, y + r]);
  line(X, Y - r, X, y + r); segs.push(['C', X, Y - c, X - c, Y, X - r, Y]);
  line(x + r, Y, X - r, Y); segs.push(['C', x + c, Y, x, Y - c, x, Y - r]);
  line(x, y + r, x, Y - r); segs.push(['C', x, y + c, x + c, y, x + r, y]);
  return [{ closed: true, start: p, segs }];
}

export function ellipseSubs(cx, cy, rx, ry = rx) {
  const kx = rx * K, ky = ry * K;
  return [{ closed: true, start: [cx + rx, cy], segs: [
    ['C', cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry],
    ['C', cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy],
    ['C', cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry],
    ['C', cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy]] }];
}

export function arcSubs(cx, cy, r, a0, a1, ry = r) {
  const rad = (d) => (d * Math.PI) / 180;
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90 - 1e-9));
  const step = rad(a1 - a0) / n;
  const k = (4 / 3) * Math.tan(step / 4);
  let t = rad(a0);
  const start = [cx + r * Math.cos(t), cy + ry * Math.sin(t)];
  const segs = [];
  for (let i = 0; i < n; i++) {
    const u = t + step;
    segs.push(['C',
      cx + r * (Math.cos(t) - k * Math.sin(t)), cy + ry * (Math.sin(t) + k * Math.cos(t)),
      cx + r * (Math.cos(u) + k * Math.sin(u)), cy + ry * (Math.sin(u) - k * Math.cos(u)),
      cx + r * Math.cos(u), cy + ry * Math.sin(u)]);
    t = u;
  }
  return [{ closed: false, start, segs }];
}

// Polyline with a corner radius per vertex.
export function polySubs(pts, closed, scale = 1) {
  const n = pts.length;
  const out = [];
  const corner = (i) => {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const r = (p[2] || 0) * scale;
    const isEnd = !closed && (i === 0 || i === n - 1);
    if (!r || isEnd) return { in: [p[0], p[1]], out: [p[0], p[1]], r: 0 };
    const v1 = [a[0] - p[0], a[1] - p[1]], v2 = [b[0] - p[0], b[1] - p[1]];
    const l1 = Math.hypot(...v1), l2 = Math.hypot(...v2);
    const u1 = [v1[0] / l1, v1[1] / l1], u2 = [v2[0] / l2, v2[1] / l2];
    const cos = Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]));
    const ang = Math.acos(cos);
    if (ang > Math.PI - 1e-3) return { in: [p[0], p[1]], out: [p[0], p[1]], r: 0 };
    let d = r / Math.tan(ang / 2);
    const lim1 = (!closed && i - 1 === 0) ? l1 : l1 / 2, lim2 = (!closed && i + 1 === n - 1) ? l2 : l2 / 2;
    d = Math.min(d, lim1, lim2);
    const rr = d * Math.tan(ang / 2);
    const h = (4 / 3) * Math.tan((Math.PI - ang) / 4) * rr;
    const s = [p[0] + u1[0] * d, p[1] + u1[1] * d], e = [p[0] + u2[0] * d, p[1] + u2[1] * d];
    return { in: s, out: e, r: rr, c1: [s[0] - u1[0] * h, s[1] - u1[1] * h], c2: [e[0] - u2[0] * h, e[1] - u2[1] * h] };
  };
  const cs = pts.map((_, i) => corner(i));
  const start = cs[0].out;
  const segs = [];
  let cur = start;
  const to = (c) => {
    if (Math.hypot(c.in[0] - cur[0], c.in[1] - cur[1]) > 1e-6) segs.push(['L', ...c.in]);
    if (c.r) segs.push(['C', ...c.c1, ...c.c2, ...c.out]);
    cur = c.out;
  };
  for (let i = 1; i < n; i++) to(cs[i]);
  if (closed) {
    const c = cs[0];
    if (c.r) { if (Math.hypot(c.in[0] - cur[0], c.in[1] - cur[1]) > 1e-6) segs.push(['L', ...c.in]); segs.push(['C', ...c.c1, ...c.c2, ...c.out]); }
  }
  out.push({ closed, start, segs });
  return out;
}

function arcToCubics(x1, y1, rx, ry, phi, fa, fs, x2, y2) {
  if (Math.hypot(x2 - x1, y2 - y1) < 1e-9) return [];
  if (!rx || !ry) return [['L', x2, y2]];
  const sinp = Math.sin((phi * Math.PI) / 180), cosp = Math.cos((phi * Math.PI) / 180);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const xp = cosp * dx + sinp * dy, yp = -sinp * dx + cosp * dy;
  rx = Math.abs(rx); ry = Math.abs(ry);
  const L = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
  if (L > 1) { rx *= Math.sqrt(L); ry *= Math.sqrt(L); }
  const s = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp) / (rx * rx * yp * yp + ry * ry * xp * xp))) * (fa === fs ? -1 : 1);
  const cxp = (s * rx * yp) / ry, cyp = (-s * ry * xp) / rx;
  const cx = cosp * cxp - sinp * cyp + (x1 + x2) / 2, cy = sinp * cxp + cosp * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => { const d = Math.hypot(ux, uy) * Math.hypot(vx, vy); let a = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / d))); return ux * vy - uy * vx < 0 ? -a : a; };
  let t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
  let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
  if (!fs && dt > 0) dt -= 2 * Math.PI; if (fs && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9)), st = dt / n, k = (4 / 3) * Math.tan(st / 4);
  const pt = (c, s2) => [cosp * rx * c - sinp * ry * s2 + cx, sinp * rx * c + cosp * ry * s2 + cy];
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = t1 + i * st, b = a + st;
    out.push(['C', ...pt(Math.cos(a) - k * Math.sin(a), Math.sin(a) + k * Math.cos(a)), ...pt(Math.cos(b) + k * Math.sin(b), Math.sin(b) - k * Math.cos(b)), ...pt(Math.cos(b), Math.sin(b))]);
  }
  const l = out[out.length - 1]; l[5] = x2; l[6] = y2;
  return out;
}

export function parsePath(d) {
  const tok = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e-?\d+)?/g) || [];
  const subs = []; let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, sub = null, pc = null, pq = null;
  // arc flags may be glued together: re-tokenise per command
  const num = () => parseFloat(tok[i++]);
  const flag = () => { const t = tok[i]; if (t.length > 1 && /^[01]/.test(t)) { tok[i] = t.slice(1); return +t[0]; } i++; return +t; };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === 'Z') { if (sub) sub.closed = true; x = sx; y = sy; sub = null; pc = pq = null; continue; }
    if (C === 'M') { x = num() + ox; y = num() + oy; sx = x; sy = y; sub = { closed: false, start: [x, y], segs: [] }; subs.push(sub); cmd = rel ? 'l' : 'L'; pc = pq = null; continue; }
    if (!sub) { sub = { closed: false, start: [x, y], segs: [] }; subs.push(sub); }
    if (C === 'L') { x = num() + ox; y = num() + oy; sub.segs.push(['L', x, y]); pc = pq = null; }
    else if (C === 'H') { x = num() + ox; sub.segs.push(['L', x, y]); pc = pq = null; }
    else if (C === 'V') { y = num() + oy; sub.segs.push(['L', x, y]); pc = pq = null; }
    else if (C === 'C') { const a = [num() + ox, num() + oy, num() + ox, num() + oy, num() + ox, num() + oy]; sub.segs.push(['C', ...a]); pc = [a[2], a[3]]; x = a[4]; y = a[5]; pq = null; }
    else if (C === 'S') { const c1 = pc ? [2 * x - pc[0], 2 * y - pc[1]] : [x, y]; const a = [num() + ox, num() + oy, num() + ox, num() + oy]; sub.segs.push(['C', ...c1, ...a]); pc = [a[0], a[1]]; x = a[2]; y = a[3]; pq = null; }
    else if (C === 'Q' || C === 'T') { const q = C === 'Q' ? [num() + ox, num() + oy] : (pq ? [2 * x - pq[0], 2 * y - pq[1]] : [x, y]); const e = [num() + ox, num() + oy]; sub.segs.push(['C', x + (2 / 3) * (q[0] - x), y + (2 / 3) * (q[1] - y), e[0] + (2 / 3) * (q[0] - e[0]), e[1] + (2 / 3) * (q[1] - e[1]), ...e]); pq = q; pc = null; x = e[0]; y = e[1]; }
    else if (C === 'A') { const rx = num(), ry = num(), ph = num(), fa = flag(), fs = flag(), ex = num() + ox, ey = num() + oy; sub.segs.push(...arcToCubics(x, y, rx, ry, ph, fa, fs, ex, ey)); x = ex; y = ey; pc = pq = null; }
    else throw new Error('bad path command ' + cmd + ' in ' + d);
  }
  return subs.filter((s) => s.segs.length);
}

export function mapSubs(subs, f) {
  return subs.map((s) => ({ closed: s.closed, start: f(...s.start), segs: s.segs.map((g) => g[0] === 'L' ? ['L', ...f(g[1], g[2])] : ['C', ...f(g[1], g[2]), ...f(g[3], g[4]), ...f(g[5], g[6])]) }));
}
export const rotate = (subs, deg, cx = 12, cy = 12) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return mapSubs(subs, (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
export const place = (subs, dx, dy, k = 1) => mapSubs(subs, (x, y) => [x * k + dx, y * k + dy]);

export function toD(subs) {
  let o = '';
  for (const s of subs) {
    o += `M${r2(s.start[0])} ${r2(s.start[1])}`;
    let [x, y] = s.start;
    for (const g of s.segs) {
      if (g[0] === 'L') {
        if (Math.abs(g[2] - y) < 0.004) o += `H${r2(g[1])}`; else if (Math.abs(g[1] - x) < 0.004) o += `V${r2(g[2])}`; else o += `L${r2(g[1])} ${r2(g[2])}`;
        x = g[1]; y = g[2];
      } else { o += `C${g.slice(1).map(r2).join(' ')}`; x = g[5]; y = g[6]; }
    }
    if (s.closed) o += 'Z';
  }
  return o;
}

const at = (p, g, t) => g[0] === 'L' ? [p[0] + (g[1] - p[0]) * t, p[1] + (g[2] - p[1]) * t]
  : (() => { const u = 1 - t; const f = (a, b, c, d) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; return [f(p[0], g[1], g[3], g[5]), f(p[1], g[2], g[4], g[6])]; })();
function cut(p, g, t0, t1) { // sub-segment
  if (g[0] === 'L') return { start: at(p, g, t0), seg: ['L', ...at(p, g, t1)] };
  const split = (P, t) => { const l = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; const ab = l(P[0], P[1]), bc = l(P[1], P[2]), cd = l(P[2], P[3]), x = l(ab, bc), y = l(bc, cd), m = l(x, y); return [[P[0], ab, x, m], [m, y, cd, P[3]]]; };
  let P = [p, [g[1], g[2]], [g[3], g[4]], [g[5], g[6]]];
  if (t1 < 1) P = split(P, t1)[0];
  if (t0 > 0) P = split(P, t0 / t1)[1];
  return { start: P[0], seg: ['C', ...P[1], ...P[2], ...P[3]] };
}

// Keep the parts of the centre line for which keep(x,y) is true.
export function clip(subs, keep) {
  const out = [];
  for (const s of subs) {
    const segs = s.segs.slice(); let p = s.start;
    if (s.closed) { const l = segs[segs.length - 1]; const e = l[0] === 'L' ? [l[1], l[2]] : [l[5], l[6]]; if (Math.hypot(e[0] - p[0], e[1] - p[1]) > 1e-6) segs.push(['L', ...p]); }
    const runs = []; let cur = null; let whole = true;
    for (const g of segs) {
      const N = 40; const f = (t) => keep(...at(p, g, t));
      let prev = f(0), t0 = 0; const cuts = [];
      for (let i = 1; i <= N; i++) { const t = i / N, v = f(t); if (v !== prev) { let a = (i - 1) / N, b = t; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (f(m) === prev) a = m; else b = m; } cuts.push([(a + b) / 2, v]); prev = v; } }
      let on = f(0); t0 = 0;
      const push = (a, b) => { if (b - a < 1e-6) return; const c = cut(p, g, a, b); if (!cur) { cur = { closed: false, start: c.start, segs: [] }; runs.push(cur); } cur.segs.push(c.seg); };
      for (const [t, v] of cuts) { if (on) push(t0, t); if (on !== v && !v) cur = null; whole = false; on = v; t0 = t; }
      if (on) push(t0, 1); else { cur = null; whole = false; }
      p = g[0] === 'L' ? [g[1], g[2]] : [g[5], g[6]];
    }
    if (whole) { out.push(s); continue; }
    // join last run to first when the closed path was kept across its start point
    if (s.closed && runs.length > 1) { const a = runs[0], z = runs[runs.length - 1]; const zl = z.segs[z.segs.length - 1]; const e = zl[0] === 'L' ? [zl[1], zl[2]] : [zl[5], zl[6]]; if (Math.hypot(e[0] - a.start[0], e[1] - a.start[1]) < 1e-4) { z.segs.push(...a.segs); runs.shift(); } }
    out.push(...runs.filter((r) => { let L = 0, q = r.start; for (const g of r.segs) for (let i = 1; i <= 8; i++) { const w = at(i === 1 ? q : q, g, i / 8), v = at(q, g, (i - 1) / 8); L += Math.hypot(w[0] - v[0], w[1] - v[1]); if (i === 8) q = g[0] === 'L' ? [g[1], g[2]] : [g[5], g[6]]; } return L > 1.3; }));
  }
  return out;
}

export function bounds(subs) {
  let b = [1e9, 1e9, -1e9, -1e9];
  for (const s of subs) { let p = s.start; const add = ([x, y]) => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }; add(p); for (const g of s.segs) { for (let i = 1; i <= 16; i++) add(at(p, g, i / 16)); p = g[0] === 'L' ? [g[1], g[2]] : [g[5], g[6]]; } }
  return b;
}

const polyOf = (s) => { const p = [s.start]; let q = s.start; for (const g of s.segs) { if (g[0] === 'L') p.push([g[1], g[2]]); else for (let i = 1; i <= 8; i++) p.push(at(q, g, i / 8)); q = g[0] === 'L' ? [g[1], g[2]] : [g[5], g[6]]; } return p; };
const area = (p) => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) / 2;
const inside = ([x, y], p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
// a point just inside a contour
const probe = (p) => { const s2 = Math.sign(area(p)) || 1; let best = null; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .02) continue; const m = [(a[0] + b[0]) / 2 - ((b[1] - a[1]) / l) * .004 * s2, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / l) * .004 * s2]; if (inside(m, p)) { if (!best || l > best[1]) best = [m, l]; } } return best && best[0]; };
// Give nested contours alternating directions so the shape reads the same under nonzero and evenodd fill rules (icon fonts need nonzero).
export function orient(subs) {
  const poly = subs.map(polyOf), size = poly.map((p) => Math.abs(area(p)));
  // Only a larger contour can hold this one. Without that test, a cut that touches the edge right at the probe turns its own body into a hole, and the cut fills in.
  return subs.map((s, i) => { const A = area(poly[i]); if (size[i] < .012) return null; const q = probe(poly[i]); if (!q) return null; let d = 0; for (let j = 0; j < poly.length; j++) if (size[j] > size[i] && inside(q, poly[j])) d++; const want = d % 2 ? -1 : 1; return Math.sign(A) === want ? s : reverse(s); }).filter(Boolean);
}
/** How deep the paint piles up under the nonzero rule. More than 1 means that a cut lies in the same direction as its body and is filled in. */
export function pileUp(subs) {
  const poly = subs.map(polyOf); if (poly.length < 2) return 1;
  return Math.max(...poly.map((p) => { const q = Math.abs(area(p)) < .012 ? null : probe(p); return q ? Math.abs(poly.reduce((w, o) => w + (inside(q, o) ? Math.sign(area(o)) : 0), 0)) : 0; }));
}
function reverse(s) {
  const pts = [s.start]; for (const g of s.segs) pts.push(g[0] === 'L' ? [g[1], g[2]] : [g[5], g[6]]);
  const segs = []; for (let i = s.segs.length - 1; i >= 0; i--) { const g = s.segs[i], e = pts[i]; segs.push(g[0] === 'L' ? ['L', ...e] : ['C', g[3], g[4], g[1], g[2], ...e]); }
  return { closed: s.closed, start: pts[pts.length - 1], segs };
}

// ---- Clean curves: turn the many small segments of a stroked outline back into a few cubics (Schneider's fitting). ----
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]], add2 = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1], len = (a) => Math.hypot(a[0], a[1]), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const bez = (c, t) => { const u = 1 - t; return [u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0], u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1]]; };
function fitOne(p, t1, t2, u, max) {
  const a = p[0], b = p[p.length - 1]; let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
  for (let i = 0; i < p.length; i++) { const t = u[i], v = 1 - t, b0 = v * v * v, b1 = 3 * v * v * t, b2 = 3 * v * t * t, b3 = t * t * t; const A1 = mul(t1, b1), A2 = mul(t2, b2); c00 += dot(A1, A1); c01 += dot(A1, A2); c11 += dot(A2, A2); const s = sub2(p[i], add2(mul(a, b0 + b1), mul(b, b2 + b3))); x0 += dot(A1, s); x1 += dot(A2, s); }
  const det = c00 * c11 - c01 * c01, L = len(sub2(b, a)); let l1 = det ? (x0 * c11 - x1 * c01) / det : 0, l2 = det ? (c00 * x1 - c01 * x0) / det : 0; if (l1 < 1e-3 * L || l2 < 1e-3 * L || Math.max(l1, l2) > max) l1 = l2 = L / 3; // a handle longer than the curve is a failed fit, and would throw a spike across the page
  return [a, add2(a, mul(t1, l1)), add2(b, mul(t2, l2)), b];
}
function fitRun(p, t1, t2, tol, depth = 0) {
  if (p.length === 2) { const d = len(sub2(p[1], p[0])) / 3; return [[p[0], add2(p[0], mul(t1, d)), add2(p[1], mul(t2, d)), p[1]]]; }
  let u = [0]; for (let i = 1; i < p.length; i++) u.push(u[i - 1] + len(sub2(p[i], p[i - 1]))); const T = u[u.length - 1]; u = u.map((x) => x / T);
  let c, worst, at0; for (let k = 0; k < 6; k++) { c = fitOne(p, t1, t2, u, T); worst = 0; at0 = p.length >> 1; for (let i = 1; i < p.length - 1; i++) { const d = len(sub2(bez(c, u[i]), p[i])); if (d > worst) { worst = d; at0 = i; } } if (worst < tol) return [c];
    if (worst > tol * 40) break;
    u = u.map((t, i) => { const q = bez(c, t), v = 1 - t; const d1 = add2(add2(mul(sub2(c[1], c[0]), 3 * v * v), mul(sub2(c[2], c[1]), 6 * v * t)), mul(sub2(c[3], c[2]), 3 * t * t)); const d2 = add2(mul(add2(sub2(c[2], mul(c[1], 2)), c[0]), 6 * v), mul(add2(sub2(c[3], mul(c[2], 2)), c[1]), 6 * t)); const e = sub2(q, p[i]); const den = dot(d1, d1) + dot(e, d2); return den ? Math.max(0, Math.min(1, t - dot(e, d1) / den)) : t; }); }
  if (depth > 12) return [c];
  const m = Math.max(1, Math.min(p.length - 2, at0)), tc = unit(sub2(p[m - 1], p[m + 1])); return [...fitRun(p.slice(0, m + 1), t1, tc, tol, depth + 1), ...fitRun(p.slice(m), mul(tc, -1), t2, tol, depth + 1)];
}
export function refit(subs, tol = .012) {
  return subs.map((s) => {
    // segments with end tangents; near-zero ones are dropped
    let p = s.start; const S = []; const push = (g, a) => { const e = g[0] === 'L' ? [g[1], g[2]] : [g[5], g[6]]; if (len(sub2(e, a)) < .004 && (g[0] === 'L' || Math.max(len(sub2([g[1], g[2]], a)), len(sub2([g[3], g[4]], a))) < .01)) return a; const n1 = g[0] === 'L' ? sub2(e, a) : [[g[1], g[2]], [g[3], g[4]], e].map((q) => sub2(q, a)).find((v) => len(v) > 1e-4), n2 = g[0] === 'L' ? sub2(e, a) : [[g[3], g[4]], [g[1], g[2]], a].map((q) => sub2(e, q)).find((v) => len(v) > 1e-4); S.push({ g, a, e, t1: unit(n1 || [1, 0]), t2: unit(n2 || [1, 0]), line: g[0] === 'L' || Math.max(...[.25, .5, .75].map((t) => { const q = at(a, g, t), d = unit(sub2(e, a)); return Math.abs((q[0] - a[0]) * d[1] - (q[1] - a[1]) * d[0]); })) < .002 }); return e; };
    for (const g of s.segs) p = push(g, p); if (s.closed && len(sub2(p, s.start)) > .004) push(['L', ...s.start], p); if (S.length < 2) return s;
    const smooth = (x, y) => dot(x.t2, y.t1) > .985; const L = (x) => len(sub2(x.e, x.a)); const straight = (x) => x.line && L(x) > .22; const n = S.length;
    const brk = S.map((x, i) => { const y = S[(i + 1) % n]; return !smooth(x, y) || straight(x) !== straight(y) || (straight(x) && straight(y) && dot(x.t2, y.t1) < .99995) || (!straight(x) && Math.min(Math.abs(x.t2[0]), Math.abs(x.t2[1])) < .012); }); // break after i: corners, line ends, and points where the curve runs level or upright
    let st = brk.lastIndexOf(true); if (st < 0) st = n - 1; const order = Array.from({ length: n }, (_, i) => (st + 1 + i) % n); const segs = []; const start = S[order[0]].a; let run = [];
    const flush = () => { if (!run.length) return; if (straight(run[0])) segs.push(['L', ...run[run.length - 1].e]); else { const P = [run[0].a]; for (const x of run) { const k = x.line ? 1 : 6; for (let i = 1; i <= k; i++) P.push(at(x.a, x.g[0] === 'L' ? x.g : x.g, i / k)); } const parts = run.length === 1 && run[0].g[0] === 'C' ? [[run[0].a, [run[0].g[1], run[0].g[2]], [run[0].g[3], run[0].g[4]], run[0].e]] : fitRun(P, run[0].t1, mul(run[run.length - 1].t2, -1), tol); for (const c of parts) segs.push(['C', ...c[1], ...c[2], ...c[3]]); } run = []; };
    order.forEach((i) => { run.push(S[i]); if (brk[i]) flush(); }); flush();
    const last = segs[segs.length - 1]; if (s.closed && last[0] === 'L' && Math.hypot(last[1] - start[0], last[2] - start[1]) < .006) segs.pop();
    return { closed: s.closed, start, segs };
  }).filter((s) => s.segs.length);
}

// Shortest path text: relative or absolute per segment, two decimals, no drift.
const num = (n) => { let s = String(r2(n)); if (s.startsWith('0.')) s = s.slice(1); else if (s.startsWith('-0.')) s = '-' + s.slice(2); return s; };
const joinN = (a) => { let o = ''; a.forEach((x, i) => { const s = num(x); o += i && !s.startsWith('-') && !(s.startsWith('.') && num(a[i - 1]).includes('.')) ? ' ' + s : s; }); return o; };
export function compact(subs) {
  let o = '', cmd = ''; let x = 0, y = 0; const emit = (c, a) => { const s = joinN(a); const glue = c === cmd && !'Mm'.includes(c) ? (s.startsWith('-') ? '' : ' ') : c; o += glue + s; cmd = c; };
  for (const s of subs) {
    const mx = r2(s.start[0]), my = r2(s.start[1]); emit('M', [mx, my]); cmd = 'M'; x = mx; y = my;
    for (const g of s.segs) {
      const e = g[0] === 'L' ? [r2(g[1]), r2(g[2])] : [r2(g[5]), r2(g[6])];
      if (g[0] === 'L') { const dx = r2(e[0] - x), dy = r2(e[1] - y); if (!dx && !dy) continue; if (!dy) { num(dx).length <= num(e[0]).length ? emit('h', [dx]) : emit('H', [e[0]]); } else if (!dx) { num(dy).length <= num(e[1]).length ? emit('v', [dy]) : emit('V', [e[1]]); } else { const a = joinN([dx, dy]), b = joinN(e); a.length <= b.length ? emit('l', [dx, dy]) : emit('L', e); } }
      else { const A = [g[1], g[2], g[3], g[4], ...e].map(r2), R = A.map((v, i) => r2(v - (i % 2 ? y : x))); joinN(R).length <= joinN(A).length ? emit('c', R) : emit('C', A); }
      [x, y] = e;
    }
    if (s.closed) { o += 'Z'; cmd = 'Z'; }
  }
  return o;
}
