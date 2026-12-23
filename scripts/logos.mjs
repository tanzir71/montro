import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import { GROUPS, HELD, PRESETS } from './stacks.config.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const require = createRequire(import.meta.url);
const SI = Object.values(require('simple-icons')); const ver = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/simple-icons/package.json'))).version;
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9+#.]/g, ''); const byTitle = new Map(SI.map((i) => [norm(i.title), i])), bySlug = new Map(SI.map((i) => [i.slug, i]));
const out = {}, groups = [], missing = [], held = new Set(HELD.map((h) => norm(h[0])));
for (const [k, list] of Object.entries(GROUPS)) { const [id, title] = k.split('|'); groups.push({ id, title }); for (const raw of list.split(',').map((s) => s.trim())) { const [t, slug] = raw.split('='); const i = slug ? bySlug.get(slug) : byTitle.get(norm(t)); if (!i) { if (!held.has(norm(t))) missing.push(t); continue; } if (held.has(norm(i.title))) continue; const e = (out[i.slug] ??= { slug: i.slug, title: i.title, groups: [], hex: i.hex, source: i.source, guidelines: i.guidelines, license: i.license?.type || null, licenseUrl: i.license?.url || null, d: i.path }); if (!e.groups.includes(id)) e.groups.push(id); } }
for (const [n, l] of Object.entries(PRESETS)) for (const s of l) if (!out[s]) console.log('preset', n, 'needs', s);
const heldOut = HELD.map(([title, group, url]) => ({ title, slug: title.toLowerCase().replace(/#/g, 'sharp').replace(/[^a-z0-9]+/g, '-'), group, url }));
fs.writeFileSync(path.join(root, 'data/logos.json'), JSON.stringify({ source: `simple-icons ${ver}`, groups, logos: Object.values(out), held: heldOut, presets: PRESETS }));
const lic = {}; for (const l of Object.values(out)) lic[l.license || 'none stated'] = (lic[l.license || 'none stated'] || 0) + 1;
console.log(Object.keys(out).length, 'logos from simple-icons', ver, '| held', heldOut.length, '| licences', JSON.stringify(lic)); if (process.argv.includes('-v')) console.log('not in simple-icons:', missing.join(', '));
