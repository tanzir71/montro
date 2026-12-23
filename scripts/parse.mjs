// Reads masters/*.txt. One icon per line:  name: tags | element; element; ...
// element = <role> <shape> <args> [@deg[,cx,cy]]
// roles: b body, B front body (keeps a gap around it), l line, g line with a gap around it,
//        d detail cut out of the body, k filled detail cut out of the body, h hole. Add ~ for the secondary tone.
// shapes: r x y w h radius | c cx cy r | e cx cy rx ry | o cx cy [r] (dot) | q x y w h radius (filled block) | a cx cy r from to [ry] | p x,y/r x,y ... [z] | m <path data>
import fs from 'node:fs'; import path from 'node:path';
import * as G from './geometry.mjs';

export function parseElement(src) {
  const m = src.trim().match(/^([bBlgdkh])(~?)\s+([rceoapmq])\s+(.*?)(?:\s*@(-?[\d.]+)(?:,([\d.]+),([\d.]+))?)?$/s);
  if (!m) throw new Error('cannot read element: "' + src + '"');
  const [, role, sec, shape, args, deg, rx, ry] = m;
  return { role, secondary: !!sec, shape, args: args.trim(), rot: deg ? [+deg, rx ? +rx : 12, ry ? +ry : 12] : null };
}

// corner: scale applied to every corner radius (1 rounded, .5 standard, 0 sharp)
export function subsOf(el, corner = 1) {
  const n = () => el.args.split(/[\s,]+/).map(Number);
  let s;
  if (el.shape === 'r') { const [x, y, w, h, r = 0] = n(); s = G.rectSubs(x, y, w, h, el.pill ? r : r * corner); }
  else if (el.shape === 'c') { const [x, y, r] = n(); s = G.ellipseSubs(x, y, r); }
  else if (el.shape === 'e') { const [x, y, a, b] = n(); s = G.ellipseSubs(x, y, a, b); }
  else if (el.shape === 'o') { const [x, y, r = 1.1] = n(); s = corner === 0 ? G.rectSubs(x - r * .9, y - r * .9, r * 1.8, r * 1.8, 0) : G.ellipseSubs(x, y, r); }
  else if (el.shape === 'q') { const [x, y, w, h = w, r = 0] = n(); s = G.rectSubs(x, y, w, h, r * corner); }
  else if (el.shape === 'a') { const [x, y, r, a, b, ry] = n(); s = G.arcSubs(x, y, r, a, b, ry || r); }
  else if (el.shape === 'p') {
    const t = el.args.split(/\s+/); const closed = t[t.length - 1] === 'z'; if (closed) t.pop();
    const pts = t.map((q) => { const [xy, r] = q.split('/'); const [x, y] = xy.split(',').map(Number); if (Number.isNaN(x + y)) throw new Error('bad point ' + q); return [x, y, r ? +r : 0]; });
    s = G.polySubs(pts, closed, corner);
  } else s = G.parsePath(el.args);
  if (el.rot) s = G.rotate(s, ...el.rot);
  if (el.at) s = G.place(s, ...el.at);
  return s;
}

// Words before the bar are search tags in any script. A word that starts with ! is a flag:
// !flat  an official sign, never faded or tinted;  !once  a sacred subject, no slash, badge or cast is made from it.
const words = (s) => { const w = s.trim().split(/\s+/).filter(Boolean), f = w.filter((x) => x[0] === '!').map((x) => x.slice(1)); return { tags: w.filter((x) => x[0] !== '!'), ...(f.length ? { flags: f } : {}) }; };

export function readMasters(dir) {
  const icons = new Map(); const cats = [];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort()) {
    const txt = fs.readFileSync(path.join(dir, f), 'utf8'); let cat = null;
    txt.split(/\r?\n/).forEach((line, i) => {
      const L = line.trim(); if (!L || L.startsWith('//')) return;
      if (L.startsWith('#')) { const [id, title, blurb] = L.slice(1).split('|').map((s) => s.trim()); cat = { id, title: title || id, blurb: blurb || '' }; if (!cats.find((c) => c.id === id)) cats.push(cat); return; }
      const m = L.match(/^([a-z0-9-]+):\s*([^|]*)\|(.*)$/); if (!m) throw new Error(`${f}:${i + 1} cannot read line: ${L.slice(0, 80)}`);
      if (icons.has(m[1])) throw new Error(`${f}:${i + 1} duplicate icon ${m[1]}`);
      try { icons.set(m[1], { name: m[1], category: cat.id, ...words(m[2]), els: m[3].split(';').filter((s) => s.trim()).map(parseElement) }); }
      catch (e) { throw new Error(`${f}:${i + 1} ${m[1]}: ${e.message}`); }
    });
  }
  return { icons, cats };
}
