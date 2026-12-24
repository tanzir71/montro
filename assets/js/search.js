// Finds icons by name, by the name another library uses, or by the job. Shared by the site and the command line.
// Rows are { name, tags, use, aliases, nearest, category, recipe }; aliases and nearest are flat lists of names.
const STOP = new Set('a an and are as at be by do for from how i icon icons in into is it its me my of on or our over someone something symbol that the their them then this to up use want when which with you your'.split(' '));
const SAME = { transfer: 'hand', pass: 'hand', give: 'hand', bot: 'agent', robot: 'agent', assistant: 'agent', chip: 'processor', cpu: 'processor', delete: 'trash', bin: 'trash', remove: 'trash', cog: 'settings', gear: 'settings', magnifier: 'search', envelope: 'mail', email: 'mail', picture: 'image', photo: 'image', sparkle: 'generate', sparkles: 'generate', money: 'banknote' };
export const fold = (s) => s.normalize('NFKC').toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
const stem = (w) => (/^[a-z]{5,}$/.test(w) ? w.replace(/(ing|ers|er|ed|es|s)$/, '') : /^[a-z]{4}$/.test(w) ? w.replace(/s$/, '') : w);
const words = (s) => fold(s).split(/[^\p{L}\p{M}\p{N}+]+/u).filter(Boolean);

export function prepare(rows) {
  return rows.map((r, order) => ({ r, order, name: fold(r.name), parts: words(r.name), tags: (r.tags || []).map(fold), alias: (r.aliases || []).map(fold), near: (r.nearest || []).map(fold), use: words(r.use || '').map(stem), cat: words(r.category || '').map(stem), made: !!r.recipe, local: /_/.test(r.name) }));
}
/** Best matches first. Each result has { row, score, exact }. */
export function search(index, query, limit = 200) {
  const q = fold(query.trim()).replace(/icon$/, ''), slug = words(q).join('-'); if (!slug) return [];
  const terms = words(q).filter((w) => !STOP.has(w)), list = terms.length ? terms : words(q), out = [];
  for (const x of index) {
    let s = 0, exact = false;
    if (x.name === slug || x.name.replace(/[_-]/g, '') === slug.replace(/-/g, '')) { s = 1000; exact = true; } else if (x.alias.includes(slug)) { s = 820; exact = true; } else if (x.tags.includes(q)) { s = x.made && !x.local ? 300 : 640; exact = !x.made || x.local; } else if (x.near.includes(slug)) s = 560; else if (x.name.startsWith(slug)) s = 500 - Math.min(80, x.name.length - slug.length);
    let hit = 0, sum = 0;
    for (const w of list) {
      const k = stem(w), alt = SAME[w] || SAME[k]; let b = 0;
      if (x.parts.includes(w) || x.parts.some((p) => stem(p) === k)) b = 60; else if (x.tags.some((t) => t === w || stem(t) === k)) b = 46; else if (x.use.includes(k)) b = 44; else if (alt && (x.parts.includes(alt) || x.use.includes(alt))) b = 40; else if (w.length > 2 && x.parts.some((p) => p.startsWith(w))) b = 34; else if (w.length > 2 && x.tags.some((t) => t.startsWith(w))) b = 24; else if (x.alias.some((a) => a.split('-').includes(w))) b = 22; else if (x.cat.includes(k)) b = 14; else if (w.length > 3 && x.name.includes(w)) b = 10;
      if (b) { hit++; sum += b; }
    }
    if (hit) { const share = hit / list.length; if (share < .25 && !s) continue; s += sum * share * (hit === list.length ? 1.5 : 1); }
    if (!s) continue;
    if (x.made && !exact) s *= .72; if (x.local && !exact) s *= .8;
    out.push({ row: x.r, score: s, exact, order: x.order });
  }
  return out.sort((a, b) => b.score - a.score || a.row.name.length - b.row.name.length || a.order - b.order).slice(0, limit);
}
/** Rows from icons.json, for prepare(). */
export const rowsFrom = (json) => json.icons.map((i) => ({ ...i, aliases: Object.values(i.aliases || {}).flat(), nearest: Object.values(i.nearest || {}).flat() }));
