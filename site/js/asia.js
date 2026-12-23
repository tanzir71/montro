import { getJson } from './site.js'; import { toSvg } from './svg.js';
// Shows what @tanziro/montro/rtl.css and the swapped drawings do on a real layout.
const demo = document.getElementById('demo'), set = document.getElementById('dir');
set.addEventListener('click', async (e) => {
  const v = e.target.dataset.v; if (!v) return; const { icons, rtl } = await getJson('lib/rtl-demo.json'); demo.dir = v; for (const b of set.children) b.setAttribute('aria-pressed', b === e.target);
  for (const s of demo.querySelectorAll('svg[data-i]')) { const n = s.dataset.i, r = rtl[n], d = icons[v === 'rtl' && r && r !== 1 ? r : n], t = document.createElement('template'); t.innerHTML = toSvg(d, { size: +s.getAttribute('width'), ...(v === 'rtl' && r === 1 ? { mirror: true } : { mirror: false }) }); t.content.firstChild.dataset.i = n; s.replaceWith(t.content.firstChild); }
});
