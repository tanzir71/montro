#!/usr/bin/env node
// montro find | svg | migrate. No dependencies.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { migrate } from '../src/migrate.js'; import { prepare, search, rowsFrom } from '../src/search.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), json = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const [cmd, ...rest] = process.argv.slice(2), flags = {}, args = [], TAKES = new Set(['from', 'style', 'family', 'size', 'stroke', 'color', 'accent', 'heading', 'limit']);
for (let i = 0; i < rest.length; i++) { const a = rest[i]; if (!a.startsWith('--')) { args.push(a); continue; } const [k, v] = a.slice(2).split('='); flags[k] = v ?? (TAKES.has(k) ? rest[++i] : true); }
const die = (m) => { console.error(m); process.exit(1); };
const HELP = `montro ${json('package.json').version}

  montro find <words>                      Find an icon by name, by its name in another set, or by the job
      --diagrams | --pieces                Look in one of the other sets instead
      --limit 12   --json
  montro svg <name>                        Print one icon as SVG
      --style line|duotone|twotone|bulk|solid   --family rounded|standard|sharp
      --size 24   --stroke 1.5   --color "#111"
  montro svg diagram:<name>                Print a diagram   --style duotone|line   --accent "#3b4bd8"
  montro svg piece:<name>                  Print a piece     --color "#46a66c"   --heading 90   --quiet   --no-shadow
  montro migrate <folder> --from <set>     Move imports from another set to Montro
      --from lucide|phosphor|remix|tabler|hugeicons
      --style line       the style to import. Filled icons always become solid
      --nearest          also change icons that only have a near match
      --write            change the files. Without it nothing is touched
`;
const STYLES = ['line', 'duotone', 'twotone', 'bulk', 'solid'], FAMILIES = ['rounded', 'standard', 'sharp'];
const named = cmd === 'svg' && /^(diagram|piece):(.+)$/.exec(args[0] || ''), style = flags.style || (named ? (named[1] === 'piece' ? 'line' : 'duotone') : 'line'), family = flags.family || 'rounded';
if (!STYLES.includes(style)) die(`Unknown style "${style}". Use ${STYLES.join(', ')}.`); if (!FAMILIES.includes(family)) die(`Unknown family "${family}". Use ${FAMILIES.join(', ')}.`);

if (!cmd || cmd === 'help' || flags.help) console.log(HELP);
else if (cmd === '--version' || cmd === 'version') console.log(json('package.json').version);
else if (cmd === 'find') {
  const q = args.join(' '); if (!q) die('Say what to look for: montro find "hand work to another agent"');
  const other = flags.diagrams ? json('dist/diagrams.json') : flags.pieces ? json('dist/pieces.json') : null, title = other && Object.fromEntries(other.groups.map((g) => [g.id, g.title]));
  const rows = other ? (other.diagrams || other.pieces).map((x) => ({ ...x, use: x.use || '', aliases: [], nearest: [], category: title[x.group] })) : rowsFrom(json('dist/icons.json')), r = search(prepare(rows), q, +(flags.limit || 12)); if (!r.length) die(`Nothing found for "${q}".`);
  if (flags.json) console.log(JSON.stringify(r.map(({ row }) => ({ name: row.name, export: row.export, use: row.use, category: row.category })), null, 1));
  else { const w = Math.max(...r.map((x) => x.row.name.length)), v = Math.max(...r.map((x) => x.row.export.length)); for (const { row } of r) console.log(`${row.name.padEnd(w)}  ${row.export.padEnd(v)}  ${row.use || (row.tags || []).slice(0, 5).join(', ')}`); }
} else if (cmd === 'svg') {
  const { toSvg } = await import('../src/svg.js'), name = args[0] || die('Which icon? montro svg agent');
  if (named) {
    const [, kind, id] = named, piece = kind === 'piece', all = json(`dist/${kind}s.json`)[kind + 's'], x = all.find((i) => i.name === id || i.export === id) || die(`There is no ${kind} called "${id}". Try: montro find ${id} --${kind}s`);
    if (!piece && !['duotone', 'line'].includes(style)) die('A diagram comes in duotone and line.'); const m = await import(pathToFileURL(path.join(root, 'dist', piece ? 'pieces.js' : `diagrams/${family}/${style}.js`)));
    console.log(toSvg(m[x.export], { ...(flags.size ? { size: +flags.size } : {}), ...(flags.stroke ? { strokeWidth: +flags.stroke } : {}), ...Object.fromEntries(['color', 'accent'].filter((k) => flags[k]).map((k) => [k, flags[k]])), ...(flags.heading ? { heading: +flags.heading } : {}), ...(flags.quiet ? { quiet: flags.quiet === 'dark' ? 'dark' : true } : {}), ...(flags['no-shadow'] ? { shadow: false } : {}) })); process.exit(0);
  }
  const icon = json('dist/icons.json').icons.find((i) => i.name === name || i.export === name) || die(`There is no icon called "${name}". Try: montro find ${name}`);
  const m = await import(pathToFileURL(path.join(root, 'dist', family, style + '.js')));
  console.log(toSvg(m[icon.export], { size: +(flags.size || 24), strokeWidth: +(flags.stroke || 1.5), ...(flags.color ? { color: flags.color } : {}) }));
} else if (cmd === 'migrate') {
  if (!flags.from) die('Say which set you are coming from: --from lucide');
  const dir = args[0] || die('Say which folder to look in: montro migrate ./src --from lucide'); if (!fs.existsSync(dir)) die(`There is no folder called ${dir}.`);
  let r; try { r = migrate({ dir, from: flags.from, style, family, nearest: !!flags.nearest, write: !!flags.write, icons: json('dist/icons.json').icons, aliases: json('data/aliases.json') }); } catch (e) { die(e.message); }
  const show = (title, map, f) => { if (!map.size) return; console.log(`\n${title}: ${map.size}`); for (const [k, v] of [...map].sort()) console.log('  ' + f(k, v)); };
  console.log(`${r.files} file${r.files === 1 ? ' uses' : 's use'} ${flags.from[0].toUpperCase() + flags.from.slice(1)}`); if (!r.files) process.exit(0);
  show('Same idea', r.same, (k, v) => `${k} -> ${v.export}`); show(flags.nearest ? 'Nearest match, changed because of --nearest' : 'Nearest match, left as is. Add --nearest to change them', r.near, (k, v) => `${k} -> ${v.export}`);
  show('Not found, still imported from the old set', r.missing, (k, v) => `${k}  (${v})`); if (r.byHand.length) { console.log(`\nChange by hand: ${r.byHand.length}`); for (const h of r.byHand) console.log('  ' + h); }
  console.log(flags.write ? `\nChanged ${r.changed} file${r.changed === 1 ? '' : 's'}. Run your build, then look at the result.` : `\nNothing was changed. Add --write to change ${r.changed} file${r.changed === 1 ? '' : 's'}.`);
} else die(`Unknown command "${cmd}".\n\n${HELP}`);
