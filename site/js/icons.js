import { copy, save, toast, tabs, getJson, up } from './site.js'; import { toSvg } from './svg.js'; import { prepare, search } from './search.js'; import { exportName } from './names.js';
const $ = (s, e = document) => e.querySelector(s), out = $('#out'), panel = $('#panel'), cols = $('#cols'), q = $('#q');
const STYLES = ['line', 'duotone', 'twotone', 'bulk', 'solid'], NAME = { line: 'Line', duotone: 'Duotone', twotone: 'Two tone', bulk: 'Bulk', solid: 'Solid', rounded: 'Rounded', standard: 'Standard', sharp: 'Sharp' }, SET = { lucide: 'Lucide', phosphor: 'Phosphor', remix: 'Remix Icon', hugeicons: 'Hugeicons', tabler: 'Tabler' }, LANG = { ar: 'Arabic', fa: 'Farsi', ur: 'Urdu', bn: 'Bangla', hi: 'Hindi', th: 'Thai', tr: 'Turkish', ko: 'Korean', ja: 'Japanese', zh: 'Chinese' };
const url = new URLSearchParams(location.search), one = (k, ok, d) => (ok.includes(url.get(k)) ? url.get(k) : d);
const now = { style: one('s', STYLES, 'line'), family: one('f', ['rounded', 'standard', 'sharp'], 'rounded'), w: +url.get('w') || 1.5, z: +url.get('z') || 24, k: /^#[0-9a-f]{6}$/i.test(url.get('k')) ? url.get('k') : '', i: url.get('i'), q: url.get('q') || '', open: new Set() };
const wide = matchMedia('(min-width:1001px)'), esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), glyph = (d, o) => toSvg(d, o).replace(' xmlns="http://www.w3.org/2000/svg"', '');
const small = (d, size = 16) => glyph(d, { size });

const index = await getJson('lib/index.json').catch(() => null); if (!index) { out.innerHTML = '<p class="none">The icons did not load. Check your connection, then reload the page.</p>'; throw new Error('index'); }
const cats = new Map(index.cats.map((c) => [c.id, c])), home = new Map(); for (const c of index.cats) { for (const n of c.drawn) home.set(n, [c.id, 0]); for (const n of c.made) home.set(n, [c.id, 1]); }
const ui = await getJson('lib/ui.json');
const file = (cat, made, style = now.style, family = now.family) => getJson(`lib/i/${family}/${style}/${cat}${made ? '.more' : ''}.json`);
const load = async (name, style, family) => (await file(...home.get(name), style, family))[name];
let sets, words; const ready = () => (words ??= getJson('lib/words.json').then((rows) => { const all = rows.map(([name, tags, use, aliases, nearest]) => ({ name, tags, use, aliases: Object.values(aliases || {}).flat(), nearest: Object.values(nearest || {}).flat(), known: aliases || {}, category: cats.get(home.get(name)[0]).title, recipe: home.get(name)[1] })); return { index: prepare(all), by: new Map(all.map((r) => [r.name, r])) }; }));

const look = () => ({ size: now.z, strokeWidth: now.w, ...(now.k ? { color: now.k } : {}) });
const state = () => { const p = new URLSearchParams(); if (now.q) p.set('q', now.q); if (now.i) p.set('i', now.i); if (now.style !== 'line') p.set('s', now.style); if (now.family !== 'rounded') p.set('f', now.family); if (now.w !== 1.5) p.set('w', now.w); if (now.z !== 24) p.set('z', now.z); if (now.k) p.set('k', now.k); const s = p.toString().replace(/%2C/g, ','); history.replaceState(null, '', s ? '?' + s : location.pathname); };
const cell = (n, tab) => `<button type="button" class="cell" data-n="${n}" title="${n}" tabindex="${tab ? 0 : -1}" aria-pressed="${n === now.i}"><i></i><span>${n}</span></button>`;

// A section draws its cells when it comes near the screen, and its icons when their file has loaded.
const eye = new IntersectionObserver((l) => { for (const e of l) { e.target.near = e.isIntersecting; if (e.isIntersecting) fill(e.target); } }, { rootMargin: '700px 0px' });
const key = () => `${now.style} ${now.family} ${now.w} ${now.z} ${now.k}`;
async function fill(g) {
  if (!g.firstChild) g.innerHTML = g.names.map((n) => cell(n)).join(''); if (g.style.minHeight) g.style.minHeight = ''; if (g.done === key()) return; const k = (g.done = key());
  const need = [...new Set(g.names.map((n) => home.get(n).join('|')))].map((x) => x.split('|'));
  try { const files = Object.assign({}, ...(await Promise.all(need.map(([c, m]) => file(c, +m))))); if (g.done !== k) return; const o = look(); for (const b of g.children) if (files[b.dataset.n]) b.firstChild.innerHTML = glyph(files[b.dataset.n], o); } catch { g.done = ''; toast('Some icons did not load. Scroll or reload to try again'); }
}
// Empty sections hold the height they will need, so the page does not jump while icons load.
const phone = matchMedia('(max-width:640px)'), room = (g) => { const min = phone.matches ? 80 : 92, h = phone.matches ? 88 : 84, per = Math.max(1, Math.floor((out.clientWidth + 18) / (min + 2))), n = Math.ceil(g.names.length / per); g.style.minHeight = n * h + (n - 1) * 2 + 'px'; };
let wideNow = 0; const refit = () => { if (out.clientWidth === wideNow) return; wideNow = out.clientWidth; for (const g of out.querySelectorAll('.grid')) if (g.names && !g.firstChild) room(g); }; new ResizeObserver(refit).observe(out);
// Opening or closing the panel changes the number of columns. This keeps one icon where it was.
const hold = (c, change) => { const y = c?.getBoundingClientRect().top; change(); refit(); if (c) scrollBy(0, c.getBoundingClientRect().top - y); };
const grid = (names) => { const g = document.createElement('div'); g.className = 'grid'; g.names = names; room(g); eye.observe(g); return g; };
const section = (title, blurb, names, id, more) => { const s = document.createElement('section'); s.className = 'grp'; if (id) s.dataset.c = id; s.innerHTML = `<div class="gh"><h2>${title}</h2><p>${blurb}</p>${more ? `<button type="button" class="lk" data-more="${id}" aria-expanded="false">${more} more with badges and frames</button>` : ''}</div>`; s.append(grid(names)); return s; };
const clear = () => { eye.disconnect(); out.textContent = ''; };
function browse() { clear(); for (const id of index.order) { const c = cats.get(id), names = c.drawn.length ? c.drawn : c.made, s = section(c.title, c.blurb, names, id, c.drawn.length && c.made.length); out.append(s); if (now.open.has(id)) grow(s, id); } $('#status').textContent = ''; spy(); tabStop(); }
function grow(s, id) { s.append(grid(cats.get(id).made)); const b = $('[data-more]', s); b.setAttribute('aria-expanded', 'true'); b.textContent = 'Show fewer'; now.open.add(id); }
async function find() {
  const ask = now.q; let w; try { w = await ready(); } catch { return toast('Search did not load. Check your connection'); } if (ask !== now.q) return; clear();
  const r = search(w.index, ask, 240), top = r.length ? r[0].score : 0, cut = r.findIndex((x, i) => i >= 3 && x.score < top * .45), k = cut < 0 ? Math.min(r.length, 24) : Math.min(cut, 40);
  // Built icons come last, and only for the ideas that matched best, so badges do not bury other drawings.
  const rest = r.slice(k), lead = r.filter((x) => !x.row.recipe).slice(0, 3).map((x) => x.row.name + '-'), near = [...rest.filter((x) => !x.row.recipe).slice(0, 48), ...rest.filter((x) => x.row.recipe && (x.exact || x.row.name.includes('_') || lead.some((l) => x.row.name.startsWith(l)))).slice(0, 72)];
  if (!r.length) { const d = document.createElement('p'); d.className = 'none'; d.innerHTML = `Nothing matches “${esc(ask)}”. Try a shorter word or the thing it does. If an icon is missing, <a href="${index.repo}/issues/new/choose">ask for it</a>.`; out.append(d); $('#status').textContent = 'No icons found'; return; }
  out.append(section(k === r.length || k > 24 ? 'Results' : 'Best match', '', r.slice(0, k).map((x) => x.row.name))); if (near.length) out.append(section('Close by', '', near.map((x) => x.row.name)));
  // The other two sets answer some searches better than an icon does.
  getJson('lib/sets.json').then((all) => { if (ask !== now.q) return; sets ??= prepare(all.map(([kind, name, tags, use]) => ({ kind, name, tags, use: use || '' }))); const hit = search(sets, ask, 40).filter((x, _, l) => x.score > l[0].score * .5), by = ['diagrams', 'pieces'].map((s) => [s, hit.filter((x) => x.row.kind === s).slice(0, 5)]).filter(([, l]) => l.length); if (!by.length) return; const p = document.createElement('p'); p.className = 'also'; p.innerHTML = by.map(([s, l]) => `<span>${s[0].toUpperCase() + s.slice(1)}: ${l.map((x) => `<a href="../${s}/?i=${x.row.name}">${x.row.name}</a>`).join(', ')}</span>`).join(''); out.firstChild.after(p); }).catch(() => {});
  $('#status').textContent = `${k + near.length} icons found`; mark(null); tabStop();
}
const draw = () => (now.q.trim() ? find() : browse()), again = () => { for (const g of out.querySelectorAll('.grid')) { if (g.near) fill(g); } };

// The panel.
async function show(name, { focus = false } = {}) {
  if (!home.has(name)) { now.i = null; return; } now.i = name; state(); for (const b of out.querySelectorAll('.cell')) b.setAttribute('aria-pressed', b.dataset.n === name);
  const [cat] = home.get(name), base = name.split('_')[0]; if (cols.classList.contains('shut')) hold($(`.cell[data-n="${name}"]`, out), () => cols.classList.remove('shut'));
  let five, w; try { [five, w] = await Promise.all([Promise.all(STYLES.map((s) => load(name, s))), ready()]); } catch { return toast('That icon did not load. Check your connection'); } if (now.i !== name) return;
  const row = w.by.get(name), known = Object.entries(row.known), cur = five[STYLES.indexOf(now.style)], exp = exportName(name), root = home.get(name)[1] ? [...home.keys()].filter((n) => !home.get(n)[1] && name.startsWith(n + '-')).sort((a, b) => b.length - a.length)[0] || base : base;
  const kin = [...home.keys()].filter((n) => n !== name && !n.includes('_') && (n === root || n.startsWith(root + '-') || n.endsWith('-' + root))).slice(0, 24), local = [...home.keys()].filter((n) => n.startsWith(base + '_') && n !== name).concat(name.includes('_') && home.has(base) ? [base] : []);
  const at = now.family === 'rounded' ? now.style : `${now.family}/${now.style}`, size = now.z, extra = (now.w !== 1.5 && !/bulk|solid/.test(now.style) ? ` strokeWidth={${now.w}}` : '') + (now.k ? ` color="${now.k}"` : '');
  const code = { React: `import { Icon } from '@tanziro/montro/react'\nimport { ${exp} } from '@tanziro/montro/${at}'\n\n<Icon icon={${exp}} size={${size}}${extra} />`, Vue: `import { Icon } from '@tanziro/montro/vue'\nimport { ${exp} } from '@tanziro/montro/${at}'\n\n<Icon :icon="${exp}" :size="${size}"${extra.replace(/strokeWidth=\{(.*?)\}/, ':stroke-width="$1"')} />`, Svelte: `import { Icon } from '@tanziro/montro/svelte'\nimport { ${exp} } from '@tanziro/montro/${at}'\n\n<Icon icon={${exp}} size={${size}}${extra} />`, HTML: glyph(cur, look()).replace(/ data-(icon|mirror)="[^"]*"/g, '') };
  panel.innerHTML = `<div class="ph"><div><h2>${name}</h2><p>${row.use ? esc(row.use) : cats.get(cat).title}</p></div><button type="button" class="ib" id="shut" aria-label="Close details">${small(ui.x)}</button></div>
<div class="view">${glyph(cur, { ...look(), size: 104 })}</div><div class="five" role="group" aria-label="Style">${STYLES.map((s, i) => `<button type="button" data-v="${s}" aria-pressed="${s === now.style}" aria-label="${NAME[s]}" title="${NAME[s]}">${small(five[i], 22)}</button>`).join('')}</div>
<div class="do"><button type="button" class="btn p" data-do="svg">${small(ui.copy, 14)}Copy SVG</button><button type="button" class="btn" data-do="file">SVG</button><button type="button" class="btn" data-do="png">PNG</button><button type="button" class="btn" data-do="name">Name</button></div>
<section><div class="tabs" role="tablist" aria-label="Code">${Object.keys(code).map((k, i) => `<button type="button" role="tab" aria-controls="p-${k}" id="pt-${k}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${k}</button>`).join('')}</div>${Object.entries(code).map(([k, c], i) => `<div id="p-${k}" role="tabpanel" aria-labelledby="pt-${k}"${i ? ' hidden' : ''}><pre class="pre" tabindex="0">${esc(c)}</pre><button type="button" class="lk" data-copy="${esc(c)}" data-said="${k} copied" style="margin-top:6px">Copy ${k}</button></div>`).join('')}</section>
${known.length ? `<section><h3>Known elsewhere as</h3><dl>${known.map(([k, v]) => `<dt>${SET[k]}</dt><dd class="code">${v.slice(0, 3).join(', ')}</dd>`).join('')}</dl></section>` : ''}${index.rtl[name] ? `<section><h3>On right-to-left pages</h3><p class="sec">${index.rtl[name] === 1 ? 'Turns with the page.' : `Use <button type="button" class="code" data-go="${index.rtl[name]}" style="text-decoration:underline">${index.rtl[name]}</button> instead.`}</p></section>` : ''}
${local.length ? `<section><h3>${name.includes('_') ? 'Other versions' : 'In other scripts'}</h3><div class="kin" data-kin></div></section>` : ''}${kin.length ? '<section><h3>Family</h3><div class="kin" data-kin></div></section>' : ''}`;
  tabs($('[role=tablist]', panel)); panel.scrollTop = 0; if (focus || !wide.matches) panel.focus({ preventScroll: true });
  for (const [box, list] of [...panel.querySelectorAll('[data-kin]')].map((b, i) => [b, local.length && !i ? local : kin])) Promise.all(list.map(async (n) => [n, await load(n)])).then((l) => { box.innerHTML = l.map(([n, d]) => { const t = n.includes('_') ? `${n}, ${LANG[n.split('_')[1]]}` : n; return `<button type="button" data-go="${n}" title="${t}" aria-label="${t}">${glyph(d, { size: 20 })}</button>`; }).join(''); }).catch(() => {});
}
const shut = () => { const n = now.i; now.i = null; state(); hold(n && $(`.cell[data-n="${n}"]`, out), () => cols.classList.add('shut')); panel.textContent = ''; for (const b of out.querySelectorAll('.cell[aria-pressed=true]')) b.setAttribute('aria-pressed', 'false'); const c = n && $(`.cell[data-n="${n}"]`, out); if (c) c.focus({ preventScroll: true }); };
const svgOf = async (o = {}) => toSvg(await load(now.i), { ...look(), ...o }).replace(/ data-(icon|mirror)="[^"]*"/g, '').replace(' aria-hidden="true"', '');
const acts = { svg: async () => copy(await svgOf(), 'SVG copied'), file: async () => save(new Blob([await svgOf()], { type: 'image/svg+xml' }), `${now.i}-${now.style}.svg`), name: () => copy(exportName(now.i), 'Name copied'),
  png: async () => { const px = 512, img = new Image(), c = Object.assign(document.createElement('canvas'), { width: px, height: px }); img.src = 'data:image/svg+xml,' + encodeURIComponent(await svgOf({ size: px, color: now.k || '#17181a' })); await img.decode(); c.getContext('2d').drawImage(img, 0, 0); c.toBlob((b) => save(b, `${now.i}-${now.style}.png`)); } };
panel.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'shut') shut(); else if (b.dataset.v) set('style', b.dataset.v); else if (b.dataset.go) show(b.dataset.go, { focus: false }); else if (b.dataset.do) acts[b.dataset.do]().catch(() => toast('That did not work. Try again')); });

// Controls.
const press = () => { for (const [id, v] of [['style', now.style], ['corners', now.family]]) for (const b of $('#seg-' + id).children) b.setAttribute('aria-pressed', b.dataset.v === v); $('#w').value = now.w; $('#wo').textContent = now.w; $('#z').value = now.z; $('#zo').textContent = now.z; $('#k').value = now.k || (getComputedStyle(document.body).color.match(/\d+/g).slice(0, 3).map((x) => (+x).toString(16).padStart(2, '0')).join('').replace(/^/, '#')); $('#w').disabled = /bulk|solid/.test(now.style); $('#reset').hidden = now.style === 'line' && now.family === 'rounded' && now.w === 1.5 && now.z === 24 && !now.k; };
function set(k, v) { now[k] = v; press(); state(); again(); if (now.i) show(now.i); }
$('#seg-style').addEventListener('click', (e) => e.target.dataset.v && set('style', e.target.dataset.v)); $('#seg-corners').addEventListener('click', (e) => e.target.dataset.v && set('family', e.target.dataset.v));
let slow; for (const [id, k] of [['#w', 'w'], ['#z', 'z']]) $(id).addEventListener('input', (e) => { $(id + 'o').textContent = e.target.value; clearTimeout(slow); slow = setTimeout(() => set(k, +e.target.value), 60); }); $('#k').addEventListener('input', (e) => { clearTimeout(slow); slow = setTimeout(() => set('k', e.target.value), 60); });
$('#reset').addEventListener('click', () => { Object.assign(now, { style: 'line', family: 'rounded', w: 1.5, z: 24, k: '' }); set('style', 'line'); q.focus(); });
$('#form').addEventListener('submit', (e) => { e.preventDefault(); const c = $('.cell', out); if (c && now.q) c.focus(); });
q.addEventListener('input', () => { now.q = q.value; $('#hint').textContent = q.value ? 'Esc' : '/'; clearTimeout(slow); slow = setTimeout(() => { state(); scrollTo({ top: 0 }); draw(); }, 90); }); q.addEventListener('focus', () => ready().catch(() => {}), { once: true });
q.addEventListener('keydown', (e) => { if (e.key === 'Escape' && q.value) { e.preventDefault(); e.stopPropagation(); q.value = ''; q.dispatchEvent(new Event('input')); } else if (e.key === 'ArrowDown') { const c = $('.cell', out); if (c) { e.preventDefault(); c.focus(); } } });
out.addEventListener('click', (e) => { const c = e.target.closest('.cell'), m = e.target.closest('[data-more]'); if (c) { e.preventDefault(); stop(c); show(c.dataset.n); } else if (m) { const s = m.closest('.grp'), id = m.dataset.more; if (now.open.has(id)) { now.open.delete(id); s.lastChild.remove(); m.setAttribute('aria-expanded', 'false'); m.textContent = `${cats.get(id).made.length} more with badges and frames`; } else grow(s, id); } });

// Arrow keys move through the grid. One icon at a time is in the tab order.
let stopAt; const stop = (c) => { if (stopAt) stopAt.tabIndex = -1; stopAt = c; c.tabIndex = 0; }, tabStop = () => requestAnimationFrame(() => { const c = $('.cell', out); if (c) stop(c); });
out.addEventListener('keydown', (e) => {
  const c = e.target.closest('.cell'); if (!c) return; const g = c.parentElement, all = [...out.querySelectorAll('.cell')], i = all.indexOf(c), per = getComputedStyle(g).gridTemplateColumns.split(' ').length; let t;
  if (e.key === 'ArrowRight') t = all[i + 1]; else if (e.key === 'ArrowLeft') t = all[i - 1]; else if (e.key === 'Home') t = g.firstChild; else if (e.key === 'End') t = g.lastChild; else if (e.key === 'c' && !e.ctrlKey && !e.metaKey) { show(c.dataset.n).then(acts.svg); return; }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const d = e.key === 'ArrowDown' ? 1 : -1, k = [...g.children].indexOf(c), n = k + d * per; if (g.children[n]) t = g.children[n]; else { const gs = [...out.querySelectorAll('.grid')], o = gs[gs.indexOf(g) + d]; if (o) { fill(o); const m = o.children.length, col = k % per; t = d > 0 ? o.children[Math.min(col, m - 1)] : o.children[Math.min(m - 1, Math.floor((m - 1) / per) * per + col)]; } else if (d < 0) { e.preventDefault(); q.focus(); return; } } } else return;
  if (t) { e.preventDefault(); stop(t); t.focus(); t.scrollIntoView({ block: 'nearest' }); const r = t.getBoundingClientRect(), top = $('#tool').getBoundingClientRect().bottom; if (r.top < top) scrollBy(0, r.top - top - 12); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && now.i && !cols.classList.contains('shut')) shut(); });

// Categories: the sidebar and chips follow the scroll.
const links = [...document.querySelectorAll('[data-c]')].filter((a) => a.tagName === 'A'), mark = (id) => { for (const a of links) { const on = a.dataset.c === id; if (on !== (a.getAttribute('aria-current') === 'true')) { a.setAttribute('aria-current', on); if (on && a.offsetParent) { const p = a.closest('.side,.chips'); if (p.id === 'chips') p.scrollTo({ left: a.offsetLeft - 28 }); else if (a.offsetTop < p.scrollTop || a.offsetTop > p.scrollTop + p.clientHeight - 60) p.scrollTop = a.offsetTop - 120; } } } };
function spy() { const line = $('#tool').getBoundingClientRect().bottom + 60; $('#tool').classList.toggle('stuck', scrollY > 8); if (now.q) return; let id = index.order[0]; for (const s of out.children) { if (s.getBoundingClientRect().top > line) break; if (s.dataset.c) id = s.dataset.c; } mark(id); }
let tick; addEventListener('scroll', () => { tick ||= requestAnimationFrame(() => { tick = 0; spy(); }); }, { passive: true });
const go = (id) => { if (now.q) { q.value = now.q = ''; state(); browse(); } const s = $(`.grp[data-c="${id}"]`, out); if (s) { const y = s.getBoundingClientRect().top + scrollY - $('#tool').offsetHeight - 80; scrollTo({ top: y }); mark(id); } };
for (const a of links) a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); go(a.dataset.c); });

q.value = now.q; if (now.q) $('#hint').textContent = 'Esc'; press(); await draw(); const c0 = url.get('c'), deep = now.i && home.has(now.i), plain = !deep && innerWidth > 1180 && !now.q;
if (deep) show(now.i); else if (plain) { const keep = location.href; await show('agent'); history.replaceState(null, '', keep); }
const later = (f) => requestAnimationFrame(() => requestAnimationFrame(f));
if (c0 && cats.has(c0) && !now.q) later(() => go(c0)); else if (deep && !now.q) { const [c, m] = home.get(now.i), s = $(`.grp[data-c="${c}"]`, out); if (m && s && cats.get(c).drawn.length) grow(s, c); later(() => { go(c); setTimeout(() => { const b = $(`.cell[data-n="${now.i}"]`, out); if (b) { b.scrollIntoView({ block: 'center' }); stop(b); } }, 120); }); }
