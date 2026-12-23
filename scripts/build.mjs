// Builds dist/ (in dist.new, then swaps it in): one flat ES module per style, types, metadata and logos.  node scripts/build.mjs [--svg]
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { loadAll } from './recipes.mjs'; import { LOCALES } from './local.mjs'; import { compile, svg, FAMILIES, STYLES } from './compile.mjs'; import { exportName, logoName } from './names.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), final = path.join(root, 'dist'), dist = path.join(root, 'dist.new');
if (!isMainThread) { const { fam, from, step } = workerData; const l = [...loadAll().icons.values()].filter((_, i) => i % step === from); const r = []; for (const i of l) r.push([i.name, compile(i, fam)]); parentPort.postMessage(r); }
else {
  // --if-needed: skip when nothing the icons depend on is newer than the last build. Used before npm pack.
  if (process.argv.includes('--if-needed') && fs.existsSync(path.join(final, 'icons.json'))) { const made = fs.statSync(path.join(final, 'icons.json')).mtimeMs, src = ['masters', 'scripts', 'data'].flatMap((d) => fs.readdirSync(path.join(root, d)).map((f) => path.join(root, d, f))); if (src.every((f) => fs.statSync(f).mtimeMs < made)) { console.log('dist is up to date'); process.exit(0); } }
  const t0 = Date.now(), { icons, cats } = loadAll(), N = Math.max(1, Math.min(8, os.cpus().length)); fs.rmSync(dist, { recursive: true, force: true }); fs.mkdirSync(dist, { recursive: true });
  const order = [...icons.keys()].sort(); const seen = new Set(); for (const n of order) { const e = exportName(n); if (seen.has(e) || /^\d/.test(e)) throw new Error('bad export name ' + e); seen.add(e); }
  const types = `export type IconLayer = readonly [kind: 's' | 'f', opacity: number, d: string];\nexport type IconData = readonly [name: string, layers: readonly IconLayer[], corner: 'rounded' | 'standard' | 'sharp', mirror?: 1];\n`; fs.writeFileSync(path.join(dist, 'types.d.ts'), types);
  for (const fam of Object.keys(FAMILIES)) {
    const parts = await Promise.all(Array.from({ length: N }, (_, k) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { fam, from: k, step: N } }); w.on('message', ok); w.on('error', no); })));
    const all = new Map(parts.flat()); fs.mkdirSync(path.join(dist, fam), { recursive: true });
    for (const s of STYLES) {
      fs.writeFileSync(path.join(dist, fam, s + '.js'), order.map((n) => `export const ${exportName(n)}=${JSON.stringify(icons.get(n).dir === 'mirror' ? [n, all.get(n)[s], fam, 1] : [n, all.get(n)[s], fam])};`).join('\n') + '\n');
      fs.writeFileSync(path.join(dist, fam, s + '.d.ts'), `import type { IconData } from '../types';\n` + order.map((n) => `export declare const ${exportName(n)}: IconData;`).join('\n') + '\n');
      if (process.argv.includes('--svg')) { const d = path.join(root, 'build/svg', fam, s); fs.mkdirSync(d, { recursive: true }); for (const n of order) fs.writeFileSync(path.join(d, n + '.svg'), svg(all.get(n)[s], fam)); }
    }
  }
  const al = JSON.parse(fs.readFileSync(path.join(root, 'data/aliases.json'))), back = {}, close = {}; const turn = (src, dst) => { for (const [lib, m] of Object.entries(src)) if (lib !== 'near') for (const [from, to] of Object.entries(m)) ((dst[to] ??= {})[lib] ??= []).push(from); }; turn(al, back); turn(al.near || {}, close);
  const uses = Object.fromEntries(fs.readFileSync(path.join(root, 'data/uses.txt'), 'utf8').trim().split(/\r?\n/).map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 2)]));
  fs.writeFileSync(path.join(dist, 'icons.json'), JSON.stringify({ categories: cats, locales: LOCALES, icons: order.map((n) => { const i = icons.get(n); return { name: n, export: exportName(n), category: i.category, tags: i.tags, use: uses[n] || null, recipe: i.recipe || null, ...(i.dir ? { rtl: i.dir === 'swap' ? i.rtl : 'mirror' } : {}), ...(i.locale ? { locale: i.locale } : {}), ...(i.same ? { sameAs: i.same } : {}), aliases: back[n] || {}, ...(close[n] ? { nearest: close[n] } : {}) }; }) }));
  const L = JSON.parse(fs.readFileSync(path.join(root, 'data/logos.json')));
  fs.writeFileSync(path.join(dist, 'logos.js'), L.logos.map((l) => `export const ${logoName(l.slug)}=${JSON.stringify([l.slug, l.title, l.hex, l.d])};`).join('\n') + '\n');
  fs.writeFileSync(path.join(dist, 'logos.d.ts'), `export type LogoData = readonly [slug: string, title: string, hex: string, d: string];\n` + L.logos.map((l) => `export declare const ${logoName(l.slug)}: LogoData;`).join('\n') + '\n');
  fs.writeFileSync(path.join(dist, 'logos.json'), JSON.stringify({ ...L, logos: L.logos.map(({ d, ...x }) => ({ ...x, export: logoName(x.slug) })) }));
  fs.rmSync(final, { recursive: true, force: true }); fs.renameSync(dist, final);
  console.log(`${order.length} icons x ${Object.keys(FAMILIES).length * STYLES.length} styles, ${L.logos.length} logos, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
