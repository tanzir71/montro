// Moves imports from another icon set to Montro. It only rewrites import statements and keeps every local name,
// so the rest of the file stays as it was. Icons without a match stay imported from the old set.
import fs from 'node:fs'; import path from 'node:path';
// strip: turns an exported name into the set's own icon name. solid: whether the name asks for the filled drawing.
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const SETS = {
  lucide: { react: ['lucide-react'], vue: ['lucide-vue-next', 'lucide-vue', '@lucide/vue'], strip: (n) => n.replace(/^Lucide(?=[A-Z])/, '').replace(/Icon$/, ''), solid: () => false, types: /^(LucideIcon|LucideProps|IconNode|createLucideIcon|icons|Icon)$/ },
  phosphor: { react: ['@phosphor-icons/react', '@phosphor-icons/react/ssr', '@phosphor-icons/react/dist/ssr', 'phosphor-react'], vue: ['@phosphor-icons/vue', 'phosphor-vue'], strip: (n) => n.replace(/^Ph(?=[A-Z])/, '').replace(/Icon$/, ''), solid: () => false, types: /^(Icon|IconProps|IconWeight|IconContext|IconBase|SSRBase|IconStyle)$/ },
  remix: { react: ['@remixicon/react'], vue: ['@remixicon/vue'], strip: (n) => n.replace(/^Ri(?=[A-Z0-9])/, '').replace(/(Line|Fill)$/, ''), solid: (n) => /Fill$/.test(n), types: /^(RemixiconComponentType|RemixiconProps)$/ },
  tabler: { react: ['@tabler/icons-react'], vue: ['@tabler/icons-vue'], strip: (n) => n.replace(/^Icon(?=[A-Z0-9])/, '').replace(/Filled$/, ''), solid: (n) => /Filled$/.test(n), types: /^(Icon|IconProps|TablerIcon|TablerIconsProps|IconNode|createReactComponent|icons|iconsList)$/ },
  hugeicons: { data: ['@hugeicons/core-free-icons', '@hugeicons-pro/core-stroke-rounded', '@hugeicons-pro/core-stroke-standard', '@hugeicons-pro/core-stroke-sharp', '@hugeicons-pro/core-solid-rounded', '@hugeicons-pro/core-duotone-rounded', '@hugeicons-pro/core-bulk-rounded', '@hugeicons-pro/core-twotone-rounded'], host: { '@hugeicons/react': '@tanziro/montro/react', '@hugeicons/vue': '@tanziro/montro/vue', '@hugeicons/svelte': '@tanziro/montro/svelte' }, strip: (n) => n.replace(/Icon$/, ''), solid: () => false, types: /^IconSvg(Element|Object)$/ },
};
const EXT = /\.(jsx?|tsx?|mjs|mts|vue|svelte|astro|mdx)$/, SKIP = new Set(['node_modules', 'dist', 'build', '.next', '.nuxt', '.svelte-kit', '.git', 'coverage', 'out']);
const walk = (d) => (fs.statSync(d).isFile() ? [d] : fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (SKIP.has(e.name) ? [] : walk(path.join(d, e.name))) : EXT.test(e.name) ? [path.join(d, e.name)] : [])));
const reg = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const pascal = (s) => s.split(/[^a-zA-Z0-9]+/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join('');

export function migrate({ dir, from, style = 'line', family = 'rounded', nearest = false, write = false, icons, aliases }) {
  const set = SETS[from]; if (!set) throw new Error(`Unknown set "${from}". Use ${Object.keys(SETS).join(', ')}.`);
  const byName = new Map(icons.map((i) => [i.name, i])), table = (m) => new Map(Object.entries(m || {}).map(([k, v]) => [plain(k), v]));
  const same = table(aliases[from]), near = table((aliases.near || {})[from]), own = new Map(icons.map((i) => [plain(i.name), i.name]));
  const target = (n) => (n.startsWith('logo:') ? { logo: true, export: ((p) => (/^\d/.test(p) ? 'N' + p : p) + 'Logo')(pascal(n.slice(5))) } : n.startsWith('held:') ? null : byName.has(n) ? { export: byName.get(n).export } : null);
  const find = (name) => { const k = plain(set.strip(name)), bare = k.replace(/0?\d+$/, ''); for (const key of k === bare || !bare ? [k] : [k, bare]) { const s = same.get(key) || own.get(key); if (s) { const t = target(s); if (t) return { kind: 'same', ...t }; return { kind: 'missing', why: 'logo not bundled, see LOGOS.md' }; } if (near.has(key)) { const t = target(near.get(key)); if (t) return { kind: 'near', ...t }; } } return { kind: 'missing', why: 'no match' }; };
  const styleOf = (s) => (family === 'rounded' ? `@tanziro/montro/${s}` : `@tanziro/montro/${family}/${s}`);
  const packages = [...(set.react || []), ...(set.vue || []), ...(set.data || []), ...Object.keys(set.host || {})], out = { files: 0, changed: 0, same: new Map(), near: new Map(), missing: new Map(), byHand: [] };
  const importRe = new RegExp(`^[ \\t]*import\\s+(type\\s+)?\\{([^}]*)\\}\\s*from\\s*(['"])(${packages.map(reg).join('|')})\\3[ \\t]*;?`, 'gm');
  const anyRe = new RegExp(`(?:from\\s*|import\\s*\\(?\\s*|require\\(\\s*)(['"])((?:${packages.map(reg).join('|')})(?:/[^'"]*)?)\\1`, 'g');

  for (const file of walk(dir)) {
    const src = fs.readFileSync(file, 'utf8'); if (!packages.some((p) => src.includes(p))) continue;
    const eol = src.includes('\r\n') ? '\r\n' : '\n', q = /from\s*"/.test(src) ? '"' : "'", semi = /;\s*$/m.test(src) ? ';' : '', rel = path.relative('.', file).split(path.sep).join('/');
    const found = [...src.matchAll(importRe)]; out.files++;
    for (const m of src.matchAll(anyRe)) if (!found.some((f) => m.index >= f.index && m.index < f.index + f[0].length)) out.byHand.push(`${rel}:${src.slice(0, m.index).split('\n').length}  ${src.slice(src.lastIndexOf('\n', m.index) + 1).split('\n')[0].trim().slice(0, 100)}`);
    if (!found.length) continue;
    let text = src, did = false; const add = new Map(), consts = [], need = new Map(); let host = null; // add: module -> specifiers
    const put = (mod, spec) => { if (!add.has(mod)) add.set(mod, new Set()); add.get(mod).add(spec); };
    const taken = new Set([...src.matchAll(/\b[A-Za-z_$][\w$]*\b/g)].map((m) => m[0])), free = (exp, mod, tag) => { let x = exp; for (let i = 0; taken.has(x) || (need.has(x) && need.get(x) !== mod + exp); i++) x = exp + tag + (i ? i + 1 : ''); need.set(x, mod + exp); return x; };
    for (const m of found.reverse()) {
      const [all, typeOnly, list, , pkg] = m, keep = [], swap = set.host && set.host[pkg]; let hit = false;
      if (typeOnly) continue; const mine = [];
      for (const raw of list.split(',').map((s) => s.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').trim()).filter(Boolean)) {
        const [, isType, name, local = name] = raw.match(/^(type\s+)?([\w$]+)(?:\s+as\s+([\w$]+))?$/) || []; if (!name || isType || set.types.test(name)) { keep.push(raw); continue; }
        if (swap) { if (name === 'HugeiconsIcon') { put(swap, `Icon as ${local}`); hit = true; } else keep.push(raw); continue; }
        const t = find(name); if (t.kind === 'missing') { out.missing.set(name, t.why); keep.push(raw); continue; }
        out[t.kind].set(name, t); if (t.kind === 'near' && !nearest) { keep.push(raw); continue; }
        hit = true; const st = set.solid(name) ? 'solid' : style;
        if (set.data) { put(t.logo ? '@tanziro/montro/logos' : styleOf(st), t.export === local ? local : `${t.export} as ${local}`); if (t.logo) out.byHand.push(`${rel}  ${local} is a logo now: use <Logo logo={${local}} />`); continue; }
        host = (set.vue || []).includes(pkg) ? '@tanziro/montro/vue' : '@tanziro/montro/react'; put(host, 'component');
        // The import keeps its own name; the old local name becomes a component.
        const use = (exp, mod, tag) => { const n = free(exp, mod, tag); put(mod, n === exp ? exp : `${exp} as ${n}`); return n; };
        if (t.logo) { mine.push(`const ${local} = component(${use(t.export, '@tanziro/montro/logos', 'Data')})`); continue; }
        const w = from === 'phosphor' ? ['fill', 'duotone'].filter((k) => new RegExp(`<${reg(local)}\\b[^>]*weight=[^>]*['"]${k}['"]|\\bweight:\\s*['"]${k}['"]`).test(src)) : [], main = use(t.export, styleOf(st), st === 'solid' ? 'Solid' : 'Data');
        const extra = w.map((k) => `${k}: ${use(t.export, styleOf(k === 'fill' ? 'solid' : 'duotone'), k === 'fill' ? 'Solid' : 'Duotone')}`);
        mine.push(`const ${local} = component(${main}${extra.length ? `, { ${extra.join(', ')} }` : ''})`);
      }
      if (!hit) continue; did = true; consts.unshift(...mine);
      if (keep.includes('IconContext')) out.byHand.push(`${rel}  IconContext does not reach Montro icons. Wrap them in <IconDefaults> from '@tanziro/montro/react'`);
      const lead = all.match(/^[ \t]*/)[0], rest = keep.length ? `${lead}import { ${keep.join(', ')} } from ${q}${pkg}${q}${semi}` : `\u0000`;
      text = text.slice(0, m.index) + rest + text.slice(m.index + all.length);
    }
    if (!did) continue; out.changed++;
    const indent = found[0][0].match(/^[ \t]*/)[0], lines = [...add].sort(([a], [b]) => (a < b ? -1 : 1)).map(([mod, s]) => `${indent}import { ${[...s].sort().join(', ')} } from ${q}${mod}${q}${semi}`);
    const block = lines.join(eol), at = text.indexOf('\u0000');
    if (at >= 0) text = text.slice(0, at) + block + text.slice(at + 1); else { const last = Math.max(...[...text.matchAll(importRe)].map((m) => m.index + m[0].length)); text = text.slice(0, last) + eol + block + text.slice(last); }
    text = text.replace(/\u0000(\r?\n)?/g, '');
    if (consts.length) { // after the last import of the same script
      const from0 = text.indexOf(block), end = text.indexOf('</script', from0), scope = end > 0 && /\.(vue|svelte|astro)$/.test(file) ? end : text.length; let last = from0 + block.length;
      for (const m of text.slice(0, scope).matchAll(/^[ \t]*import\s(?:[^'"]*?from\s*)?(['"])[^'"]+\1[ \t]*;?/gm)) last = Math.max(last, m.index + m[0].length);
      text = text.slice(0, last) + eol + eol + consts.map((c) => indent + c + semi).join(eol) + (/^\s*?\n\s*?\n/.test(text.slice(last)) || /^\s*<\/script/.test(text.slice(last)) ? '' : eol) + text.slice(last);
    }
    if (write) fs.writeFileSync(file, text);
  }
  return out;
}
