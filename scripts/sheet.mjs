// Contact sheets for eyeballing:  node scripts/sheet.mjs <out.png> [--cat ai,agents] [--names a,b] [--style line] [--family rounded] [--all] [--size 48] [--cols 16] [--from 0] [--count 160]
//   node scripts/sheet.mjs <out.png> --diagrams [--group trust] [--names rag] [--style line] [--family sharp]
//   node scripts/sheet.mjs <out.png> --pieces [--group crew] [--names agent] [--color "#35a79e"]   each one large, turned, and small, on a dot canvas
import fs from 'node:fs'; import path from 'node:path'; import { Resvg } from '@resvg/resvg-js';
import { loadAll } from './recipes.mjs'; import { compile, svg, STYLES, FAMILIES } from './compile.mjs';
const a = process.argv.slice(2), out = a[0]; const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
if (a.includes('--diagrams') || a.includes('--pieces')) {
  const { toSvg } = await import('../src/svg.js'), P = a.includes('--pieces'), pick = (l) => l.filter((x) => (!opt('group') || opt('group').split(',').includes(x.group)) && (!opt('names') || opt('names').split(',').includes(x.name)));
  let cells; if (P) { const m = await import('./pieces.mjs'); cells = pick(m.readPieces().pieces).map((p) => [p.name, [p.name, m.drawPiece(p), 'rounded', 0, m.PIECE, opt('color', p.color)]]); } else { const m = await import('./diagrams.mjs'), f = opt('family', 'rounded'); cells = pick(m.readDiagrams().diagrams).map((d) => [d.name, [d.name, m.drawDiagram(d, f)[opt('style', 'duotone')], f, 0, m.BOX]]); }
  const S = +opt('size', P ? 128 : 144), cols = +opt('cols', 8), cw = S + 24, ch = S + (P ? 66 : 32), W = cols * cw + 8, H = Math.ceil(cells.length / cols) * ch + 8, at = (d, x, y, size, o = {}) => toSvg(d, { size, color: P ? undefined : '#111', accent: '#3b4bd8', ...o, attributes: { x, y } });
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${P ? '#f8f8f9' : '#fff'}"/>`; if (P) for (let y = 8; y < H; y += 16) for (let x = 8; x < W; x += 16) s += `<circle cx="${x}" cy="${y}" r=".9" fill="#d5d7dc"/>`;
  cells.forEach(([n, d], i) => { const x = 16 + (i % cols) * cw, y = 10 + Math.floor(i / cols) * ch; s += at(d, x, y, S) + (P ? at(d, x + 4, y + S, 40, { heading: 30 }) + at(d, x + 50, y + S + 6, 28, { heading: 110 }) + at(d, x + 86, y + S + 10, 20) : '') + `<text x="${x + S / 2}" y="${y + S + (P ? 50 : 12)}" font-family="DejaVu Sans" font-size="9" fill="#666" text-anchor="middle">${n}</text>`; });
  fs.writeFileSync(out, new Resvg(s + '</svg>', { font: { loadSystemFonts: true } }).render().asPng()); console.log(cells.length, W + 'x' + H); process.exit(0);
}
const { icons } = loadAll(); let list = [...icons.values()];
if (opt('cat')) { const c = opt('cat').split(','); list = list.filter((i) => c.includes(i.category)); }
if (opt('names')) { const c = opt('names').split(','); list = c.map((n) => icons.get(n) || (() => { throw new Error('no icon ' + n); })()); }
if (a.includes('--drawn')) list = list.filter((i) => !i.recipe);
list = list.slice(+opt('from', 0), +opt('from', 0) + +opt('count', 400));
const size = +opt('size', 48), fam = opt('family', 'rounded'), style = opt('style', 'line'), all = a.includes('--all');
const cells = []; for (const i of list) { if (all) { for (const f of all && opt('families', 'rounded').split(',')) { const c = compile(i, f); for (const s of STYLES) cells.push([`${i.name}${s === 'line' ? '' : ' ' + s}`, c[s], f]); } } else cells.push([i.name, compile(i, fam)[style], fam]); }
const cols = +opt('cols', all ? 10 : 16), cw = Math.max(size + 24, 84), ch = size + 34, W = cols * cw, H = Math.ceil(cells.length / cols) * ch + 8;
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
cells.forEach(([n, l, f], i) => { const x = (i % cols) * cw + (cw - size) / 2, y = Math.floor(i / cols) * ch + 8; s += `<g transform="translate(${x} ${y}) scale(${size / 24})">${svg(l, f, { color: '#111' }).replace(/<\/?svg[^>]*>/g, '')}</g><text x="${x + size / 2}" y="${y + size + 13}" font-family="DejaVu Sans" font-size="8.5" fill="#555" text-anchor="middle">${n.length > 17 ? n.slice(0, 16) + '…' : n}</text>`; });
s += '</svg>'; fs.writeFileSync(out, new Resvg(s, { font: { loadSystemFonts: true } }).render().asPng()); console.log(list.length, 'icons', W + 'x' + H);
