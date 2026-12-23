// Release checks on the drawings: canvas bounds, empty styles, duplicates, names.
import { loadAll } from './recipes.mjs'; import { compile, FAMILIES, STYLES } from './compile.mjs'; import * as G from './geometry.mjs';
const { icons, missing } = loadAll(); const bad = [], seen = new Map(); const fams = process.argv.includes('--all') ? Object.keys(FAMILIES) : ['rounded'];
for (const i of icons.values()) for (const f of fams) {
  let c; try { c = compile(i, f); } catch (e) { bad.push(['error', i.name, e.message]); continue; }
  for (const s of STYLES) { if (!c[s].length) bad.push(['empty', i.name, f + ' ' + s]); for (const [t, , d] of c[s]) { if (/NaN|undefined/.test(d)) bad.push(['nan', i.name, s]); } }
  if (f === 'rounded') { let b = [99, 99, -99, -99]; for (const [t, , d] of c.line) { const q = G.bounds(G.parsePath(d)), p = t === 's' ? .75 : 0; b = [Math.min(b[0], q[0] - p), Math.min(b[1], q[1] - p), Math.max(b[2], q[2] + p), Math.max(b[3], q[3] + p)]; } if (b[0] < .5 || b[1] < .5 || b[2] > 23.5 || b[3] > 23.5) bad.push(['bounds', i.name, b.map(G.r2).join(' ')]); if (Math.max(b[2] - b[0], b[3] - b[1]) < 9 && !/^number-0_/.test(i.name)) bad.push(['small', i.name, b.map(G.r2).join(' ')]); const k = JSON.stringify(c.line); if (seen.has(k) && !i.same) bad.push(['duplicate', i.name, seen.get(k)]); else seen.set(k, i.name); }
}
const by = {}; for (const [k, n, m] of bad) (by[k] ??= []).push(`${n} [${m}]`); for (const k in by) console.log(`${k} (${by[k].length}): ${by[k].slice(0, 60).join('; ')}`);
console.log(icons.size, 'icons,', bad.length, 'problems', missing.length ? 'missing ' + missing : ''); if (bad.some(([k]) => k !== 'small')) process.exitCode = 1;
