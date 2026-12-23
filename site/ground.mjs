// What lies under the pieces on the example canvases: three real maps and three floors. The build writes each one as a picture, light and dark.
// Everything here is a base layer. If you notice it before the pieces, it is too strong.
import fs from 'node:fs'; import { W, H, SCENES } from './js/scene.js';
const INK = {
  light: { land: '#F4F4F2', water: '#DEE4E8', field: '#EFF0EA', field2: '#EBEDE4', field3: '#F1F0E8', vines: '#ECEEE6', rows: '#DFE2D7', wood: '#E2E8DF', green: '#E9EDE6', sand: '#EFEDE3', pier: '#E4E5E5', building: '#E8E9E9', side: '#DADCDD', road: '#FFFFFF', rim: '#DEDFE0', foot: '#DDDEDC', rail: '#CDD0D3', stream: '#CFD9E1', boxes: '#DADDE0', boxes2: '#D1D5D9', boxes3: '#E1E3E4', floor: '#FDFDFC', wall: '#AEB3BA', thin: '#D3D6DA', soft: '#E8E9EA', fill: '#F0F1F1', dot: '#D9DBDE' },
  dark: { land: '#161719', water: '#111519', field: '#191B1A', field2: '#1C1F1C', field3: '#1B1B19', vines: '#1A1D1A', rows: '#222622', wood: '#19201B', green: '#1A1F1C', sand: '#1E1E1B', pier: '#25272A', building: '#202225', side: '#292B2E', road: '#26282B', rim: '#1D1E20', foot: '#242628', rail: '#303337', stream: '#141A20', boxes: '#26292C', boxes2: '#2C2F33', boxes3: '#212427', floor: '#1A1B1D', wall: '#5A5F66', thin: '#36393D', soft: '#26282B', fill: '#1F2123', dot: '#2B2D31' },
};
const box = (x, y, w, h) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`, dice = (n) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; }, n1 = (v) => Math.round(v * 10) / 10;
// A door is a gap in a wall and the quarter circle it swings through. way is where it opens to: n, e, s or w.
const door = (c, x, y, way, s = 18) => { const flat = way === 'n' || way === 's', k = way === 's' || way === 'e' ? 1 : -1; return `<path d="${flat ? `M${x} ${y}h${s}` : `M${x} ${y}v${s}`}" stroke="${c.floor}" stroke-width="4"/><path d="${flat ? `M${x} ${y}v${k * s}A${s} ${s} 0 0 ${k > 0 ? 0 : 1} ${x + s} ${y}` : `M${x} ${y}h${k * s}A${s} ${s} 0 0 ${k > 0 ? 1 : 0} ${x} ${y + s}`}" stroke="${c.thin}" stroke-width=".7"/>`; };
const line = (d, stroke, w, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"${more}/>`, area = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;

const map = (key, c, wide = {}) => {
  const L = JSON.parse(fs.readFileSync(new URL(`./maps/${key}.json`, import.meta.url), 'utf8')).layers, w = { major: 11, mid: 9, minor: 6.5, lane: 3, foot: .8, ...wide }, on = (k, f) => (L[k] ? f(L[k]) : ''), join = ' stroke-linejoin="round" stroke-linecap="round"';
  return area(box(0, 0, W, H), c.land) + ['sand', 'field', 'field2', 'field3', 'vines', 'green', 'wood'].map((k) => on(k, (d) => area(d, c[k], ` fill-rule="evenodd" stroke="${c.land}" stroke-width=".8"`))).join('') + on('rows', (d) => line(d, c.rows, .7)) + on('water', (d) => area(d, c.water, ' fill-rule="evenodd"')) + on('stream', (d) => line(d, c.stream, 1.6)) + on('pier', (d) => line(d, c.pier, 2.4)) + ['boxes', 'boxes2', 'boxes3'].map((k) => on(k, (d) => area(d, c[k]))).join('')
    + on('foot', (d) => line(d, c.foot, w.foot)) + ['lane', 'minor', 'mid', 'major'].map((k) => on(k, (d) => line(d, c.rim, w[k] + 1.4, join))).join('') + ['lane', 'minor', 'mid', 'major'].map((k) => on(k, (d) => line(d, c.road, w[k], join))).join('') + on('rail', (d) => line(d, c.rail, .8)) + on('building', (d) => area(d, c.building, ` fill-rule="evenodd" stroke="${c.side}" stroke-width=".6"`));
};

/** 61 by 29 metres at 5 cm a unit. The rooms differ in size, because the work in them does. */
const office = (c) => {
  const shell = 'M110 70H1330V650H420V590H110Z', inner = 'M110 190H560M250 70V190M440 70V190M560 70V190M560 124H650M590 70V124M620 70V124M650 70V124M960 70V270M960 270H1120M1200 270H1330M1040 430H1330M1040 430V650M1196 430V650M700 250H880V420H700ZM790 250V420M790 336H880M700 520H880V650M700 520V650';
  const stairs = Array.from({ length: 9 }, (_, i) => `M${706 + i * 8.6} 258V330`).join('') + 'M704 294H788', lifts = 'M704 342H742V376H704ZM704 342L742 376M742 342L704 376M746 342H784V376H746ZM746 342L784 376M784 342L746 376', wc = [806, 830, 854].map((x) => `M${x} 256h16v20h-16z`).join('') + [806, 830, 854].map((x) => `M${x} 396h16v18h-16z`).join('');
  const kitchen = 'M976 74H1200V92H976ZM1040 74V92M1120 74V92M1156 78h26v10h-26z', shelves = 'M706 632H874V646H706ZM748 632V646M790 632V646M832 632V646', desk = 'M452 606H532V622H452Z';
  return area(box(0, 0, W, H), c.land) + area(shell, c.floor) + area('M960 70H1330V270H960ZM700 250H880V420H700Z', c.fill, ' opacity=".55"') + [stairs, lifts, wc, kitchen, shelves, desk].map((d) => line(d, c.thin, .6)).join('') + `<g fill="none">${line(inner, c.wall, .8)}${[[200, 190, 's'], [330, 190, 's'], [524, 190, 's'], [566, 124, 's', 13], [598, 124, 's', 13], [628, 124, 's', 13], [1130, 430, 's'], [1262, 430, 's'], [842, 520, 'n'], [808, 420, 's', 14], [850, 420, 's', 14]].map((d) => door(c, ...d)).join('')}${door(c, 960, 205, 'w', 26)}${line(shell, c.wall, 2.4)}${line(shell, c.floor, 1.2, ' stroke-dasharray="34 9"')}${door(c, 470, 650, 's', 20)}${door(c, 490, 650, 's', 20)}</g>`;
};

/** 100 by 45 metres at 7.6 cm a unit. Racks of different lengths, some of them half empty, and loads standing where they were put down. */
const DOCKS = [142, 226, 310, 394, 640, 724, 808, 976];
const warehouse = (c) => {
  const roll = dice(11), shell = 'M60 142H318V52H1384V566H1196V632H60Z', racks = [[392, 92, 262], [392, 304, 428], [459, 92, 428], [526, 92, 428], [593, 92, 214], [593, 256, 428], [660, 92, 428], [727, 92, 348], [794, 92, 428], [861, 180, 428]], low = [[952, 92, 246], [952, 118, 246], [952, 144, 176], [952, 170, 246], [952, 196, 210], [1250, 92, 96], [1250, 118, 96], [1250, 144, 96]];
  let posts = '', frames = '', loads = '', loads2 = '', shelves = ''; for (let x = 139; x < 1384; x += 158) for (let y = 142; y < 630; y += 122) if (x > 318 || y > 150) if ((x < 1196 || y < 560) && x !== 929 && !racks.some(([u, v, end]) => x > u - 4 && x < u + 33 && y > v - 4 && y < end + 4)) posts += box(x - 2, y - 2, 4, 4);
  for (const [x, y, end] of racks) { frames += box(x, y, 29, end - y) + `M${x + 14.5} ${y}V${end}`; for (let v = y; v < end - 15; v += 18) { if ((v - y) % 36 === 0 && v > y) frames += `M${x} ${v}h29`; for (const u of [x + 1.5, x + 16]) { const p = roll(); if (p > .26) { const d = box(n1(u + roll()), n1(v + 1.6 + roll()), 11, n1(12 + roll() * 3)); if (p > .7) loads2 += d; else loads += d; } } } }
  for (const [x, y, w] of low) { shelves += box(x, y, w, 9); for (let u = x + 22; u < x + w - 4; u += 22) shelves += `M${u} ${y}v9`; }
  const floor = DOCKS.map((x) => `M${x - 22} 626V566M${x + 22} 626V566`).join(''), doors = DOCKS.map((x) => `M${x - 19} 632H${x + 19}`).join(''), walk = 'M352 74V456H930V74M352 456H92V170M930 456V540H1176M930 290H1368';
  return area(box(0, 0, W, H), c.land) + area(shell, c.floor) + line(walk, c.soft, 9) + line(walk, c.floor, 7.4) + line(floor, c.thin, .8, ' stroke-dasharray="5 4"') + area(frames.replace(/M[\d.]+ [\d.]+[Vh][\d.]+(?=M|$)/g, ''), c.fill) + area(loads, c.boxes3) + area(loads2, c.boxes) + line(frames, c.thin, .7) + line(shelves, c.thin, .7)
    + line('M1240 560V462H1384M1306 462V560', c.wall, .8) + area(posts, c.wall, ' opacity=".7"') + line(shell, c.wall, 1.4) + line(doors, c.floor, 3) + line(DOCKS.map((x) => `M${x - 19} 629H${x + 19}`).join(''), c.thin, .9) + `<g fill="none">${door(c, 1262, 462, 'n')}${door(c, 1330, 462, 'n')}${door(c, 60, 300, 'w', 22)}</g>`;
};

/** A plain canvas, the kind people drop things on. Frames of different sizes, joined where work passes. */
const LINKS = 'M392 312C436 312 412 192 456 192M392 352C452 352 440 470 500 470M706 180C730 180 728 188 752 188M590 276C590 324 612 324 612 372M850 256C850 326 780 302 780 372M948 176C984 176 964 270 1000 270M830 470C926 470 904 326 1000 326M1092 368C1092 412 1076 408 1076 452';
const agents = (c) => { let dots = ''; for (let y = 12; y < H; y += 24) for (let x = 12; x < W; x += 24) dots += `M${x - .7} ${y}h1.4`; return area(box(0, 0, W, H), c.land) + line(dots, c.dot, 1.4) + line(LINKS, c.wall, 1, ' stroke-linecap="round" stroke-dasharray="0 4.5"') + SCENES.agents.rooms.map(([, x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${c.floor}" stroke="${c.thin}" stroke-width=".7"/>`).join(''); };

const draw = { agents, office, warehouse, rides: (c) => map('rides', c), farm: (c) => map('farm', c, { mid: 6, minor: 4, lane: 2.4 }), port: (c) => map('port', c, { major: 7, mid: 6, minor: 5, lane: 2.6 }) };
export const ground = (key, dark) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${draw[key](INK[dark ? 'dark' : 'light'])}</svg>`;
