// Shared by every page: theme, menu, copy buttons, tabs.
const root = document.documentElement, $ = (s, e = document) => e.querySelector(s);
export const up = document.body.dataset.up;
let timer; export function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 1800); }
export async function copy(text, said = 'Copied') {
  try { await navigator.clipboard.writeText(text); } catch { const a = Object.assign(document.createElement('textarea'), { value: text }); a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) return toast('Copying is blocked in this browser'); }
  toast(said);
}
export const save = (blob, name) => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
export const getJson = (() => { const seen = new Map(); return (path) => { if (!seen.has(path)) seen.set(path, fetch(up + path).then((r) => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); }).catch((e) => { seen.delete(path); throw e; })); return seen.get(path); }; })();

$('#theme').addEventListener('click', () => { const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; root.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('montro-theme', root.dataset.theme); } catch { /* private mode */ } });
const menu = $('#menu'), nav = $('#nav'); menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', open); $('.gh1').hidden = !open; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu.click(); menu.focus(); } });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-copy]'); if (b) copy(b.dataset.copy, b.dataset.said); });
// Tabs: <div class="tabs" role="tablist"><button role="tab" aria-controls="id">
export function tabs(list) {
  const all = [...list.querySelectorAll('[role=tab]')]; const pick = (t, focus) => { for (const x of all) { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; } if (focus) t.focus(); };
  list.addEventListener('click', (e) => { const t = e.target.closest('[role=tab]'); if (t) pick(t); }); list.addEventListener('keydown', (e) => { const i = all.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (i >= 0 && d) { e.preventDefault(); pick(all[(i + d + all.length) % all.length], true); } });
}
document.querySelectorAll('[role=tablist]').forEach(tabs);
// "/" goes to the search field.
document.addEventListener('keydown', (e) => { const f = $('[data-find]'); if (f && e.key === '/' && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { e.preventDefault(); f.focus(); f.select(); } });
