// What every page shares: data, icons as inline SVG, header, footer.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { toSvg } from '../src/svg.js'; import { exportName } from '../scripts/names.mjs';
export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const json = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
export const config = json('site/config.json'), pkg = json('package.json'), data = json('dist/icons.json'), logos = json('dist/logos.json'), coverage = json('data/coverage.json'), diagrams = json('dist/diagrams.json'), pieces = json('dist/pieces.json');
export const icons = new Map(data.icons.map((i) => [i.name, i])), cats = data.categories, total = icons.size, drawn = data.icons.filter((i) => !i.recipe).length;
export const STYLES = ['line', 'duotone', 'twotone', 'bulk', 'solid'], FAMILIES = ['rounded', 'standard', 'sharp'];
export const lib = {}; for (const f of FAMILIES) { lib[f] = {}; for (const s of STYLES) lib[f][s] = await import(`../dist/${f}/${s}.js`); } const logoLib = await import('../dist/logos.js');
export const DIA = {}; for (const f of FAMILIES) { DIA[f] = {}; for (const s of ['duotone', 'line']) DIA[f][s] = Object.fromEntries(Object.values(await import(`../dist/diagrams/${f}/${s}.js`)).map((d) => [d[0], d])); } export const PIECES = Object.fromEntries(Object.values(await import('../dist/pieces.js')).map((p) => [p[0], p]));
export const n = (x) => x.toLocaleString('en-US'); export const AI = ['ai-actions', 'agents', 'ai-tools', 'context', 'retrieval', 'models', 'inference', 'reasoning', 'ai-safety', 'generative'];
export const isAsia = (c) => /^(asia|local)-/.test(c); export const count = {}; for (const i of data.icons) count[i.category] = (count[i.category] || 0) + 1;
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// Inline icons drop the parts a page does not need: xmlns and the data attributes.
const slim = (s) => s.replace(' xmlns="http://www.w3.org/2000/svg"', '').replace(/ data-(icon|logo|diagram|piece)="[^"]*"/, '').replace(' data-mirror=""', '');
export function ic(name, { size = 24, style = 'line', family = 'rounded', stroke = 1.5, id } = {}) { const i = icons.get(name); if (!i) throw new Error('no icon ' + name); const s = slim(toSvg(lib[family][style][i.export], { size, strokeWidth: stroke })); return id ? s.replace('<svg', `<svg data-i="${name}"`) : s; }
export const dia = (name, { size = 96, style = 'duotone', family = 'rounded', accent = 'var(--spell)' } = {}) => { const d = DIA[family][style][name]; if (!d) throw new Error('no diagram ' + name); return slim(toSvg(d, { size, accent })); };
const bySlug = new Map(logos.logos.map((l) => [l.slug, l])); export const logo = (s) => bySlug.get(s) || (() => { throw new Error('no logo ' + s); })();
export const lg = (slug, size = 18, label) => { logo(slug); const L = Object.values(logoLib).find((x) => x[0] === slug); return slim(toSvg(L, { size, label: label ? L[1] : '' })); }; export const logoData = Object.fromEntries(Object.values(logoLib).map((l) => [l[0], l]));
export const say = (name) => { const s = name.replace(/_.*/, '').replace(/-/g, ' '); return s[0].toUpperCase() + s.slice(1); };
export { exportName }; export const tgz = `https://github.com/${config.repo}/releases/download/v${pkg.version}/${pkg.name.slice(1).replace('/', '-')}-${pkg.version}.tgz`; export const install = config.npm ? 'npm i ' + pkg.name : 'npm i ' + tgz;

const NAV = [['Icons', 'icons/'], ['Diagrams', 'diagrams/'], ['Pieces', 'pieces/'], ['Stacks', 'stacks/'], ['Asia', 'asia/'], ['Guide', 'guide/']];
/** up is '' on the landing page and '../' one folder down. */
export function page({ up = '../', at = '', title, description, body, full = false, scripts = [], head = '' }) {
  const repo = `https://github.com/${config.repo}`, url = config.site + (up ? at : '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}"><link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${config.site}og.png"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${up}assets/fonts/instrument-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${up}assets/fonts/instrument-sans-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}assets/site.css">
<script>try{var t=localStorage.getItem('montro-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>${head}
</head>
<body data-up="${up}">
<a class="skip" href="#main">Skip to content</a>
<header class="top${full ? ' full' : ''}"><div class="${full ? '' : 'w'}"><a class="brand" href="${up || './'}">${ic('generate', { size: 18 })}Montro</a>
<nav class="nav" id="nav" aria-label="Main">${NAV.map(([t, h]) => `<a href="${up}${h}"${h === at ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="gh1" hidden href="${repo}">GitHub</a></nav>
<div class="r"><a href="${repo}">GitHub</a><button class="ib" id="theme" type="button" aria-label="Switch between light and dark">${ic('sun-moon', { size: 16 })}</button><button class="ib menu" id="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav">${ic('menu', { size: 18 })}</button></div></div></header>
<main id="main">
${body}
</main>
${full ? '' : `<footer class="w"><div class="ft"><span class="bn" lang="bn">মন্ত্র</span><span>Montro is Bangla for a spell</span><nav aria-label="More"><a href="${up}guide/">Guide</a><a href="${repo}/blob/main/LOGOS.md">Logo policy</a><a href="${up}llms.txt">llms.txt</a><a href="${repo}/blob/main/LICENSE">MIT licence</a><a href="https://tanziro.com">tanziro.com</a></nav></div></footer>`}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script type="module" src="${up}assets/js/site.js"></script>${scripts.map((s) => `<script type="module" src="${up}assets/js/${s}"></script>`).join('')}
</body>
</html>
`;
}
