import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { exportName, logoName } from '../scripts/names.mjs'; import { bounds, parsePath, pileUp } from '../scripts/geometry.mjs'; const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), json = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const { diagramName, pieceName } = await import('../scripts/names.mjs');
const data = json('dist/icons.json'), logos = json('dist/logos.json'), names = new Set(data.icons.map((i) => i.name)), FAM = ['rounded', 'standard', 'sharp'], STY = ['line', 'duotone', 'twotone', 'bulk', 'solid'];

test('names are unique and follow the rule', () => {
  assert.equal(names.size, data.icons.length); assert.equal(new Set(data.icons.map((i) => i.export)).size, names.size);
  for (const i of data.icons) { assert.match(i.name, /^[a-z0-9]+(-[a-z0-9]+)*(_[a-z]{2})?$/); assert.equal(i.export, exportName(i.name)); }
  for (const l of logos.logos) assert.equal(l.export, logoName(l.slug));
});
test('every style has every icon, with a drawing and a type', async () => {
  for (const f of FAM) for (const s of STY) {
    const m = await import(`../dist/${f}/${s}.js`), types = fs.readFileSync(path.join(root, `dist/${f}/${s}.d.ts`), 'utf8'); assert.equal(Object.keys(m).length, data.icons.length, `${f}/${s}`); assert.equal(types.match(/^export declare const/gm).length, data.icons.length);
    for (const i of data.icons) { const d = m[i.export]; assert.equal(d[0], i.name); assert.equal(d[2], f); assert.ok(d[1].length, `${i.name} is empty in ${f}/${s}`); for (const [k, o, p] of d[1]) { assert.match(k, /^[sf]$/); assert.ok(o > 0 && o <= 1); assert.match(p, /^M/); assert.ok(!/NaN|undefined|Infinity/.test(p), i.name); } if (s === 'solid' || s === 'bulk') assert.ok(d[1].every(([k]) => k === 'f'), `${i.name} has a stroke in ${s}`); }
  }
});
test('no drawing leaves its canvas in any style', async () => {
  for (const f of FAM) for (const s of STY) for (const [name, layers] of Object.values(await import(`../dist/${f}/${s}.js`))) for (const [k, , d] of layers) { const b = bounds(parsePath(d)), w = k === 's' ? .75 : 0; assert.ok(Math.min(b[0], b[1]) - w > -.6 && Math.max(b[2], b[3]) + w < 24.6, `${name} in ${f}/${s} reaches ${b.map((x) => x.toFixed(1)).join(' ')}`); }
});
test('every cut in a filled drawing stays open', async () => {
  const shut = [], look = (name, where, d) => { if (pileUp(parsePath(d)) > 1) shut.push(`${name} in ${where}`); };
  for (const f of FAM) for (const s of ['bulk', 'solid']) for (const [name, layers] of Object.values(await import(`../dist/${f}/${s}.js`))) for (const [, , d] of layers) look(name, `${f}/${s}`, d);
  for (const [name, layers] of Object.values(await import('../dist/pieces.js'))) for (const [, , d] of layers) look(name, 'pieces', d);
  assert.deepEqual(shut, []);
});
test('old names lead to icons or logos that exist', () => {
  const slugs = new Set(logos.logos.map((l) => l.slug)); for (const [lib, m] of Object.entries(json('data/aliases.json'))) { if (lib === 'near') { for (const x of Object.values(m)) for (const to of Object.values(x)) assert.ok(names.has(to), to); continue; } for (const [from, to] of Object.entries(m)) assert.ok(names.has(to) || to.startsWith('held:') || slugs.has(to.replace('logo:', '')), `${lib} ${from} -> ${to}`); }
});
test('diagrams and pieces are complete, typed and inside their canvas', async () => {
  const diagrams = json('dist/diagrams.json').diagrams, pieces = json('dist/pieces.json').pieces, D = await import('../dist/diagrams/rounded/duotone.js'), P = await import('../dist/pieces.js'), types = (f) => fs.readFileSync(path.join(root, f), 'utf8').match(/^export declare const/gm).length;
  for (const f of FAM) for (const s of ['line', 'duotone']) { assert.equal(Object.keys(await import(`../dist/diagrams/${f}/${s}.js`)).length, diagrams.length); assert.equal(types(`dist/diagrams/${f}/${s}.d.ts`), diagrams.length); } assert.equal(Object.keys(P).length, pieces.length); assert.equal(types('dist/pieces.d.ts'), pieces.length);
  for (const d of diagrams) { const x = D[d.export]; assert.equal(d.export, diagramName(d.name)); assert.equal(x[4], 96); assert.ok(d.use, d.name); assert.ok(x[1].some(([k]) => k === 'a'), `${d.name} has no accent`); for (const i of d.icons) assert.ok(names.has(i), i); }
  for (const p of pieces) { const x = P[p.export]; assert.equal(p.export, pieceName(p.name)); assert.equal(x[4], 32); assert.equal(x[5], p.color); assert.ok(names.has(p.icon), `${p.name}: ${p.icon}`); assert.ok(x[1].some(([k]) => k === 'c'), `${p.name} cannot change colour`); for (const [k, o, d, f] of x[1]) { assert.match(k, /^[cpu]$/); assert.equal(!!f, k !== 'c'); assert.ok(o > 0 && o <= 1); const b = bounds(parsePath(d)); assert.ok(Math.min(...b) >= 0 && Math.max(...b) <= 32, p.name); } }
});
test('right-to-left replacements exist, and sacred subjects have no built versions', () => {
  for (const i of data.icons) if (i.rtl && i.rtl !== 'mirror') assert.ok(names.has(i.rtl), i.rtl);
  const once = fs.readdirSync(path.join(root, 'masters')).flatMap((f) => fs.readFileSync(path.join(root, 'masters', f), 'utf8').split(/\r?\n/)).filter((l) => l.includes('!once')).map((l) => l.split(':')[0].trim()); assert.ok(once.length > 5);
  for (const n of once) for (const x of ['-off', '-ai', '-dot', '-plus', '-x', '-check']) assert.ok(!names.has(n + x), n + x);
});
test('categories, uses and stack presets point at real things', () => {
  const cats = new Set(data.categories.map((c) => c.id)); for (const i of data.icons) assert.ok(cats.has(i.category), i.category);
  for (const l of fs.readFileSync(path.join(root, 'data/uses.txt'), 'utf8').trim().split(/\r?\n/)) assert.ok(names.has(l.split(':')[0]), l);
  const slugs = new Set(logos.logos.map((l) => l.slug)); for (const [p, l] of Object.entries(logos.presets)) for (const s of l) assert.ok(slugs.has(s), `${p}: ${s}`);
  for (const h of logos.held) assert.ok(!slugs.has(h.slug), `${h.title} is held and must not be bundled`);
});
