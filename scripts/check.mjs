// Release checks on the drawings: canvas bounds, empty styles, duplicates, names.
import { loadAll } from './recipes.mjs'; import { compile, FAMILIES, STYLES } from './compile.mjs'; import * as G from './geometry.mjs'; import { readPieces, drawPiece } from './pieces.mjs'; import { readDiagrams, drawDiagram, DIAGRAM_STYLES } from './diagrams.mjs';
const { icons, missing } = loadAll(); const bad = [], seen = new Map(); const fams = process.argv.includes('--all') ? Object.keys(FAMILIES) : ['rounded'];
for (const i of icons.values()) for (const f of fams) {
  let c; try { c = compile(i, f); } catch (e) { bad.push(['error', i.name, e.message]); continue; }
  for (const s of STYLES) { if (!c[s].length) bad.push(['empty', i.name, f + ' ' + s]); for (const [t, , d] of c[s]) { if (/NaN|undefined/.test(d)) bad.push(['nan', i.name, s]); } }
  if (f === 'rounded') { let b = [99, 99, -99, -99]; for (const [t, , d] of c.line) { const q = G.bounds(G.parsePath(d)), p = t === 's' ? .75 : 0; b = [Math.min(b[0], q[0] - p), Math.min(b[1], q[1] - p), Math.max(b[2], q[2] + p), Math.max(b[3], q[3] + p)]; } if (b[0] < .5 || b[1] < .5 || b[2] > 23.5 || b[3] > 23.5) bad.push(['bounds', i.name, b.map(G.r2).join(' ')]); if (Math.max(b[2] - b[0], b[3] - b[1]) < 9 && !/^number-0_/.test(i.name)) bad.push(['small', i.name, b.map(G.r2).join(' ')]); const k = JSON.stringify(c.line); if (seen.has(k) && !i.same) bad.push(['duplicate', i.name, seen.get(k)]); else seen.set(k, i.name); }
}
// Diagrams: inside the 96 box with 3 px to spare, big enough, not repeated, and with an accent to show where the work is.
const { diagrams } = readDiagrams(), pics = new Map();
for (const d of diagrams) for (const f of fams) {
  let c; try { c = drawDiagram(d, f); } catch (e) { bad.push(['error', d.name, e.message]); continue; }
  for (const s of DIAGRAM_STYLES) for (const [, , p] of c[s]) if (!p || /NaN|undefined/.test(p)) bad.push(['nan', d.name, f + ' ' + s]);
  if (!c.duotone.some(([t]) => t === 'a')) bad.push(['no accent', d.name, f]); if (f !== 'rounded') continue;
  let b = [99, 99, -99, -99]; for (const [t, , p] of c.duotone) { const q = G.bounds(G.parsePath(p)), w = t === 's' ? .75 : 0; b = [Math.min(b[0], q[0] - w), Math.min(b[1], q[1] - w), Math.max(b[2], q[2] + w), Math.max(b[3], q[3] + w)]; }
  if (b[0] < 3 || b[1] < 3 || b[2] > 93 || b[3] > 93) bad.push(['diagram bounds', d.name, b.map(G.r2).join(' ')]); if (Math.max(b[2] - b[0], b[3] - b[1]) < 70) bad.push(['diagram small', d.name, b.map(G.r2).join(' ')]);
  if (Math.abs((b[0] + b[2]) / 2 - 48) > 4 || Math.abs((b[1] + b[3]) / 2 - 48) > 6) bad.push(['off centre', d.name, [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2].map(G.r2).join(' ')]);
  const k = JSON.stringify(c.line); if (pics.has(k)) bad.push(['duplicate', d.name, pics.get(k)]); else pics.set(k, d.name);
}
// Pieces: the shadow inside the 32 box, a colour people can change, and an icon to show in lists.
const { pieces } = readPieces(); for (const p of pieces) { let l; try { l = drawPiece(p); } catch (e) { bad.push(['error', p.name, e.message]); continue; }
  if (l.some(([, , d]) => !d || /NaN|undefined/.test(d))) bad.push(['empty', p.name]); if (!l.some(([k]) => k === 'c')) bad.push(['no colour of its own', p.name]); if (!icons.has(p.icon || p.name)) bad.push(['no icon for lists', p.name, p.icon || p.name]);
  const b = G.bounds(G.parsePath(l[0][2])); if (b[0] < 0 || b[1] < 0 || b[2] > 32 || b[3] + .7 > 32) bad.push(['piece bounds', p.name, b.map(G.r2).join(' ')]); }
const by = {}; for (const [k, n, m] of bad) (by[k] ??= []).push(`${n} [${m}]`); for (const k in by) console.log(`${k} (${by[k].length}): ${by[k].slice(0, 60).join('; ')}`);
console.log(icons.size, 'icons,', diagrams.length, 'diagrams,', pieces.length, 'pieces,', bad.length, 'problems', missing.length ? 'missing ' + missing : ''); if (bad.some(([k]) => k !== 'small')) process.exitCode = 1;
