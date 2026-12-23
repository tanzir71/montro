// Builds the whole site into build/site: pages, the data they load, and the files for agents. Run npm run build first.
//   node scripts/site.mjs            build
//   node scripts/site.mjs --serve    build, then open http://localhost:4173/montro/
import fs from 'node:fs'; import path from 'node:path';
import { root, config, pkg, data, logos, icons, cats, lib, diagrams, pieces, DIA, PIECES, logoData, STYLES, FAMILIES, AI, isAsia, n, total, drawn, esc, install, page, ic } from '../site/layout.mjs';
import * as landing from '../site/landing.mjs'; import * as browse from '../site/icons.mjs'; import * as dias from '../site/diagrams.mjs'; import * as tops from '../site/pieces.mjs'; import { SCENES, still, cast } from '../site/js/scene.js'; import { ground } from '../site/ground.mjs'; import { toSvg } from '../src/svg.js'; import * as stacks from '../site/stacks.mjs'; import * as asia from '../site/asia.mjs'; import * as guide from '../site/guide.mjs';
const out = path.join(root, 'build/site'), t0 = Date.now(); fs.rmSync(out, { recursive: true, force: true });
const put = (f, v) => { const p = path.join(out, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, typeof v === 'string' || Buffer.isBuffer(v) ? v : JSON.stringify(v)); }, base = new URL(config.site).pathname;

// Pages
put('index.html', landing.html); for (const [d, m] of [['icons', browse], ['diagrams', dias], ['pieces', tops], ['stacks', stacks], ['asia', asia], ['guide', guide]]) put(d + '/index.html', m.html);
put('404.html', page({ up: base, title: 'Page not found · Montro', description: 'This page does not exist.', head: '<meta name="robots" content="noindex">', body: `<div class="w"><div class="pt"><h1>This page is not here</h1><p>The link may be old. Every icon is on the <a href="${base}icons/" style="text-decoration:underline;text-underline-offset:3px">icons page</a>.</p></div></div>` }));
put('.nojekyll', ''); put('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${config.site}sitemap.xml\n`);
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'icons/', 'diagrams/', 'pieces/', 'stacks/', 'asia/', 'guide/'].map((u) => `<url><loc>${config.site}${u}</loc></url>`).join('')}</urlset>\n`);

// Styles, fonts and scripts. The browser runs the library's own drawing and search code.
const copy = (from, to) => put(to, fs.readFileSync(path.join(root, from)));
for (const f of fs.readdirSync(path.join(root, 'site/static'))) copy('site/static/' + f, f); copy('site/site.css', 'assets/site.css'); for (const f of fs.readdirSync(path.join(root, 'site/fonts'))) copy('site/fonts/' + f, 'assets/fonts/' + f);
for (const f of fs.readdirSync(path.join(root, 'site/js'))) copy('site/js/' + f, 'assets/js/' + f); for (const f of ['core.js', 'svg.js', 'search.js']) copy('src/' + f, 'assets/js/' + f); copy('scripts/names.mjs', 'assets/js/names.js');

// Data for the icon browser: names first, words when someone searches, drawings one category and style at a time.
const get = (name, s = 'line', f = 'rounded') => lib[f][s][icons.get(name).export], group = (c, made) => data.icons.filter((i) => i.category === c && !!i.recipe === made);
const repl = (i) => (i.rtl === 'mirror' ? 1 : i.rtl); put('lib/hero.json', landing.heroData());
put('lib/index.json', { repo: `https://github.com/${config.repo}`, order: browse.groups.flatMap(([, l]) => l), rtl: Object.fromEntries(data.icons.filter((i) => i.rtl).map((i) => [i.name, repl(i)])), cats: cats.map((c) => ({ id: c.id, title: c.title, blurb: c.blurb, drawn: group(c.id, false).map((i) => i.name), made: group(c.id, true).map((i) => i.name) })) });
put('lib/words.json', data.icons.map((i) => { const r = [i.name, i.tags, i.use || '', i.aliases || {}, i.nearest || {}]; while (r.length > 2 && (!r.at(-1) || !Object.keys(r.at(-1)).length)) r.pop(); return r; }));
put('lib/ui.json', { x: get('x'), copy: get('copy'), play: get('play'), pause: get('pause') });
for (const f of FAMILIES) for (const s of STYLES) for (const c of cats) for (const made of [false, true]) { const g = group(c.id, made); if (g.length) put(`lib/i/${f}/${s}/${c.id}${made ? '.more' : ''}.json`, Object.fromEntries(g.map((i) => [i.name, get(i.name, s, f)]))); }
// Diagrams and pieces. Every piece is also a file of its own, and each example canvas has a still picture.
const shapes = (l) => Object.fromEntries([...new Set(l)].map((x) => [x, get(x)])), file = (d, o) => toSvg(d, o).replace(/ data-[a-z]+="[^"]*"| aria-hidden="true"/g, '');
put('lib/diagrams.json', { ...diagrams, shapes: shapes(diagrams.diagrams.flatMap((d) => d.icons)) }); for (const f of FAMILIES) for (const s of ['duotone', 'line']) put(`lib/d/${f}/${s}.json`, DIA[f][s]);
put('lib/pieces.json', { ...pieces, shapes: shapes(pieces.pieces.map((p) => p.icon)) }); for (const g of pieces.groups) put(`lib/p/${g.id}.json`, Object.fromEntries(pieces.pieces.filter((p) => p.group === g.id).map((p) => [p.name, PIECES[p.name]]))); for (const p of pieces.pieces) put(`pieces/${p.name}.svg`, file(PIECES[p.name], { size: 64 }));
const piece = (m) => PIECES[m] || (() => { throw new Error('no piece ' + m); })(); for (const k of Object.keys(SCENES)) { for (const d of ['', '-dark']) { put(`lib/s/${k}${d}.svg`, still(k, piece, toSvg, !!d)); put(`lib/s/${k}-map${d}.svg`, ground(k, !!d)); } put(`lib/s/${k}.json`, Object.fromEntries([...new Set(cast(k).map((a) => a.m))].map((m) => [m, piece(m)]))); } put('lib/s/index.json', Object.fromEntries(Object.keys(SCENES).map((k) => [k, tops.fleet(k)])));
put('lib/sets.json', [...diagrams.diagrams.map((d) => ['diagrams', d.name, d.tags, d.use]), ...pieces.pieces.map((p) => ['pieces', p.name, p.tags])]); put('diagrams.json', diagrams); put('pieces.json', pieces);
const rtl = Object.fromEntries(asia.demoIcons.map((x) => [x, repl(icons.get(x)) || 0])); put('lib/rtl-demo.json', { rtl, icons: Object.fromEntries([...asia.demoIcons, ...Object.values(rtl).filter((r) => typeof r === 'string')].map((x) => [x, get(x)])) });
put('lib/logos/index.json', { groups: Object.fromEntries(logos.groups.map((g) => [g.id, g.title])), logos: logos.logos.map(({ slug, title, groups, hex, source, license, licenseUrl }) => ({ slug, title, groups, hex, source, license, licenseUrl })) });
for (const g of logos.groups) put(`lib/logos/${g.id}.json`, Object.fromEntries(logos.logos.filter((l) => l.groups.includes(g.id)).map((l) => [l.slug, logoData[l.slug][3]])));

// Files for agents and other tools
put('icons.json', fs.readFileSync(path.join(root, 'dist/icons.json')));
const T = Object.fromEntries(cats.map((c) => [c.id, c.title])), names = (c, made) => group(c, made).map((i) => i.name).join(', ');
put('llms.txt', `# Montro

> ${n(total)} open source icons in 15 styles, with AI and tech stacks first, plus ${logos.logos.length} official tech logos, ${diagrams.diagrams.length} diagrams of AI workflows and ${pieces.pieces.length} coloured 3D objects seen from above. React, Vue, Svelte, web component and plain SVG.

Install: ${install}

## Rules

- An icon called context-window is exported as ContextWindowIcon. A local version called bold_bn is BoldIcon_bn. The logo claude is ClaudeLogo, and a logo that starts with a digit gets an N in front.
- Import the drawing, then pass it to the component:
  import { Icon } from '@tanziro/montro/react'
  import { ContextWindowIcon } from '@tanziro/montro/line'
  <Icon icon={ContextWindowIcon} size={20} />
- Vue uses @tanziro/montro/vue, Svelte uses @tanziro/montro/svelte. For plain HTML or a string, use toSvg from @tanziro/montro/svg.
- Styles: @tanziro/montro/line, @tanziro/montro/duotone, @tanziro/montro/twotone, @tanziro/montro/bulk, @tanziro/montro/solid. Other corners: @tanziro/montro/standard/line, @tanziro/montro/sharp/line, and so on. Names are the same in all of them.
- Logos come from @tanziro/montro/logos and use the Logo component. Never recolour part of a logo or draw over it.
- Diagrams: import { RagDiagram } from '@tanziro/montro/diagrams', then <Icon icon={RagDiagram} accent="#3b4bd8" />. They are 96 pixels wide. Use them to explain a workflow, never as a small icon.
- Pieces: import { AgentPiece } from '@tanziro/montro/pieces', then <Icon icon={AgentPiece} size={56} heading={90} color="#35a79e" />. Use them on canvases, floor plans and maps, from 20 pixels up. On MapLibre or Mapbox, use addPieces from '@tanziro/montro/map'.
- Give an icon a label only when it stands alone, for example in a button with no text.
- For right-to-left pages, import @tanziro/montro/rtl.css once.

## Choosing

- Do not guess a name. Look below, search ${config.site}icons.json, or run: npx @tanziro/montro find "what the icon should say"
- agent is a person-like worker. model is the thing that predicts. generate is one press that makes something. Do not use generate as a general AI badge.
- To copy one drawn icon into a project without installing anything: npx shadcn@latest add ${config.site}r/agent.json (swap agent for the name)
- Names from Lucide, Phosphor, Remix Icon, Hugeicons and Tabler are listed under aliases in icons.json. To move a project over: npx @tanziro/montro migrate ./src --from lucide

## AI icons

${AI.map((c) => `### ${T[c]}\n\n${group(c, false).map((i) => `- ${i.name}${i.use ? `: ${i.use}` : ''}`).join('\n')}`).join('\n\n')}

## Everything else

${browse.groups.flatMap(([, l]) => l).filter((c) => !AI.includes(c)).map((c) => `### ${T[c]}\n\n${names(c, false) || names(c, true)}`).join('\n\n')}

## Diagrams

${diagrams.groups.map((g) => `### ${g.title}\n\n${diagrams.diagrams.filter((d) => d.group === g.id).map((d) => `- ${d.name}: ${d.use}`).join('\n')}`).join('\n\n')}

## Pieces

${pieces.groups.map((g) => `- ${g.title}: ${pieces.pieces.filter((p) => p.group === g.id).map((p) => p.name).join(', ')}`).join('\n')}

## Built names

These follow a pattern, but not every combination exists. Check the name in icons.json first.

${guide.recipes.map(([h, r, p]) => `- ${h}: ${p} (${n(data.icons.filter((i) => i.recipe === r).length)})`).join('\n')}

## Logos

${logos.logos.map((l) => l.slug).join(', ')}

Not included, because their owners ask for it: ${logos.held.map((h) => h.title).join(', ')}.
`);

// shadcn registry: one component per drawn icon, with nothing to install.
const jsx = (d) => d[1].map(([k, o, p]) => `      <path d="${p}"${k === 'f' ? ' fill="currentColor" stroke="none"' : ''}${o < 1 ? ` opacity={${o}}` : ''} />`).join('\n');
const item = (i) => ({ $schema: 'https://ui.shadcn.com/schema/registry-item.json', name: i.name, type: 'registry:component', title: i.export, description: i.use || `${T[i.category]}: ${i.tags.slice(0, 4).join(', ')}`, files: [{ path: `icons/${i.name}.tsx`, type: 'registry:component', target: `components/icons/${i.name}.tsx`, content: `import type { SVGProps } from "react"\n\n// From Montro, MIT licence: ${config.site}\nexport function ${i.export}(props: SVGProps<SVGSVGElement>) {\n  return (\n    <svg\n      xmlns="http://www.w3.org/2000/svg"\n      width={24}\n      height={24}\n      viewBox="0 0 24 24"\n      fill="none"\n      stroke="currentColor"\n      strokeWidth={1.5}\n      strokeLinecap="round"\n      strokeLinejoin="round"\n      aria-hidden={props["aria-label"] ? undefined : true}\n      {...props}\n    >\n${jsx(get(i.name))}\n    </svg>\n  )\n}\n` }] });
const drawing = (kind, x, d, box, use) => { const P = kind === 'piece', attr = (o) => Object.entries(o).map(([k, v]) => ` ${k}=${typeof v === 'string' && v[0] !== '{' ? `"${v}"` : v}`).join(''), body = d[1].map(([k, o, p, f]) => `      <path${attr({ d: p, ...(k === 's' ? {} : { fill: k === 'a' ? '{accent}' : k === 'c' ? '{color}' : f || 'currentColor', ...(P ? {} : { stroke: 'none' }) }), ...(o < 1 ? { opacity: `{${o}}` } : {}), ...(k === 'u' ? { transform: 'translate(0 .7)' } : {}) })} />`).join('\n');
  return { $schema: 'https://ui.shadcn.com/schema/registry-item.json', name: `${kind}-${x.name}`, type: 'registry:component', title: x.export, description: use, files: [{ path: `icons/${kind}-${x.name}.tsx`, type: 'registry:component', target: `components/icons/${kind}-${x.name}.tsx`, content: `import type { SVGProps } from "react"\n\n// From Montro, MIT licence: ${config.site}\nexport function ${x.export}({ ${P ? `color = "${d[5]}"` : 'accent = "currentColor"'}, ...props }: SVGProps<SVGSVGElement>${P ? '' : ' & { accent?: string }'}) {\n  return (\n    <svg\n      xmlns="http://www.w3.org/2000/svg"\n      width={${P ? 48 : box}}\n      height={${P ? 48 : box}}\n      viewBox="0 0 ${box} ${box}"\n      fill="none"${P ? '' : `\n      stroke="currentColor"\n      strokeWidth={1.5}\n      strokeLinecap="round"\n      strokeLinejoin="round"`}\n      aria-hidden={props["aria-label"] ? undefined : true}\n      {...props}\n    >\n${body}\n    </svg>\n  )\n}\n` }] }; };
const own = [...data.icons.filter((i) => !i.recipe).map(item), ...diagrams.diagrams.map((x) => drawing('diagram', x, DIA.rounded.duotone[x.name], 96, x.use)), ...pieces.pieces.map((x) => drawing('piece', x, PIECES[x.name], 32, `Seen from above: ${x.tags.slice(0, 4).join(', ')}`))]; for (const i of own) put(`r/${i.name}.json`, i);
put('r/registry.json', { $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'montro', homepage: config.site, items: own.map(({ $schema, files, ...i }) => ({ ...i, files: files.map(({ content, ...f }) => f) })) });
// Iconify JSON, three styles.
const plain = (d) => d[1].map(([k, o, p]) => (k === 's' ? `<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"${o < 1 ? ` opacity="${o}"` : ''} d="${p}"/>` : `<path fill="currentColor"${o < 1 ? ` opacity="${o}"` : ''} d="${p}"/>`)).join('');
for (const s of ['line', 'duotone', 'solid']) put(`iconify/montro-${s}.json`, { prefix: `montro-${s}`, info: { name: `Montro ${s}`, total, version: pkg.version, author: { name: 'Tanzir Rahman', url: 'https://tanziro.com' }, license: { title: 'MIT', spdx: 'MIT', url: `https://github.com/${config.repo}/blob/main/LICENSE` }, height: 24, samples: ['agent', 'model', 'generate'], palette: false }, icons: Object.fromEntries(data.icons.map((i) => [i.name.replace('_', '-lang-'), { body: plain(get(i.name, s)) }])), width: 24, height: 24 });

let files = 0, bytes = 0; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { files++; bytes += fs.statSync(p).size; } } }; walk(out);
console.log(`build/site: ${n(files)} files, ${(bytes / 1048576).toFixed(0)} MB, ${((Date.now() - t0) / 1000).toFixed(1)} s`);

if (process.argv.includes('--serve')) {
  const http = await import('node:http'), type = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', xml: 'application/xml' }, port = +(process.env.PORT || 4173);
  http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (!u.startsWith(base)) { r.writeHead(302, { location: base }); return r.end(); } let f = path.join(out, u.slice(base.length)); if (!f.startsWith(out)) { r.writeHead(403); return r.end(); } if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!u.endsWith('/')) { r.writeHead(301, { location: u + '/' }); return r.end(); } f = path.join(f, 'index.html'); } const ok = fs.existsSync(f); r.writeHead(ok ? 200 : 404, { 'content-type': type[(ok ? f : '.html').split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(ok ? f : path.join(out, '404.html')).pipe(r); }).listen(port, () => console.log(`http://localhost:${port}${base}`));
}
