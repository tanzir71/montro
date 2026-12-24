import { getJson, toast } from './site.js'; import { toSvg } from './svg.js';
const run = document.getElementById('run'), now = { style: 'line', family: 'rounded' };
document.querySelector('.sw').addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const key = b.dataset.style ? 'style' : 'family'; now[key] = b.dataset[key];
  for (const x of b.parentElement.children) x.setAttribute('aria-pressed', x === b);
  try { const set = (await getJson('lib/hero.json'))[now.family][now.style]; for (const s of run.querySelectorAll('svg[data-i]')) { const t = document.createElement('template'); t.innerHTML = toSvg(set[s.dataset.i], { size: 18 }); t.content.firstChild.dataset.i = s.dataset.i; s.replaceWith(t.content.firstChild); } } catch { toast('Could not load that style. Check your connection'); }
});
const pick = document.getElementById('pick'), ct = document.getElementById('ct');
const compare = () => { for (const r of ct.rows) [...r.cells].forEach((c, i) => c.classList.toggle('on', i === +pick.value + 1)); }; pick.addEventListener('change', compare); compare();
const more = document.getElementById('more'); more.addEventListener('click', () => { document.getElementById('ix').classList.add('all'); more.hidden = true; more.setAttribute('aria-expanded', 'true'); document.querySelector('#ix a:nth-child(9)').focus(); });
