// Checks the built site. Skipped until npm run site has made one.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'build/site'), skip = !fs.existsSync(path.join(out, 'index.html')) && 'run npm run site first', read = (f) => fs.readFileSync(path.join(out, f), 'utf8'), base = skip ? '/' : new URL(JSON.parse(fs.readFileSync(path.join(root, 'site/config.json'), 'utf8')).site).pathname;
const pages = ['index.html', 'icons/index.html', 'stacks/index.html', 'asia/index.html', 'guide/index.html', '404.html'];
test('links between pages work', { skip }, () => {
  const names = new Set(JSON.parse(read('icons.json')).icons.map((i) => i.name)), cats = new Set(JSON.parse(read('lib/index.json')).cats.map((c) => c.id));
  for (const p of pages) for (const [, h] of read(p).matchAll(/(?:href|src)="([^"]*)"/g)) {
    if (/^(https?:|data:|mailto:)/.test(h)) continue; const u = new URL(h.replace(/&amp;/g, '&'), 'http://x' + base + p); assert.ok(u.pathname.startsWith(base), `${p}: ${h}`); let f = u.pathname.slice(base.length); if (!f || f.endsWith('/')) f += 'index.html'; assert.ok(fs.existsSync(path.join(out, f)), `${p}: ${h}`);
    if (u.hash) assert.ok(read(f).includes(`id="${u.hash.slice(1)}"`), `${p}: ${h}`); if (u.searchParams.get('i')) assert.ok(names.has(u.searchParams.get('i')), h); if (u.searchParams.get('c')) assert.ok(cats.has(u.searchParams.get('c')), h);
  }
});
test('every icon is in the data the browser loads, once', { skip }, () => { const ix = JSON.parse(read('lib/index.json')), all = ix.cats.flatMap((c) => [...c.drawn, ...c.made]); assert.equal(new Set(all).size, all.length); assert.equal(all.length, JSON.parse(read('icons.json')).icons.length); assert.deepEqual([...ix.order].sort(), ix.cats.map((c) => c.id).sort()); });
test('counts in the README match', { skip }, () => { const { icons } = JSON.parse(read('icons.json')), md = fs.readFileSync(path.join(root, 'README.md'), 'utf8'), pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')), n = icons.length.toLocaleString('en-US'); assert.ok(md.includes(n), `README.md should say ${n}`); assert.ok(pkg.description.includes(n), `package.json should say ${n}`); });
test('agent files are complete', { skip }, () => { const t = read('llms.txt'); assert.match(t, /- agent: /); assert.doesNotMatch(t, /undefined|\[object/); const r = JSON.parse(read('r/agent.json')); assert.match(r.files[0].content, /export function AgentIcon/); const list = JSON.parse(read('r/registry.json')).items; for (const i of list) assert.ok(fs.existsSync(path.join(out, 'r', i.name + '.json')), i.name); });
