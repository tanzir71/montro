import { defineComponent, h, inject, provide, computed } from 'vue';
import { draw, drawLogo, isLogo, fromOther, INSET } from './core.js';
const KEY = Symbol.for('montro.defaults'), any = [Number, String], opt = { type: Boolean, default: undefined };
const defined = (o) => { const r = {}; for (const k in o) if (o[k] !== undefined) r[k] = o[k]; return r; };
const common = { size: any, strokeWidth: any, absoluteStroke: opt, color: String, accent: String, lang: String };

export const Icon = defineComponent({
  name: 'MontroIcon', props: { icon: { type: [Array, Object], required: true }, ...common, heading: Number, shadow: { type: Boolean, default: undefined }, quiet: { type: [Boolean, String], default: undefined }, label: String, mirror: opt },
  setup(p, { slots }) {
    const base = inject(KEY, null);
    return () => { const { icon, ...o } = p, i = draw(icon, defined(o), base ? base.value : {}), paths = i.paths.map((x, k) => h('path', { key: k, ...x })); return h('svg', i.svg, [i.turn ? h('g', { transform: i.turn }, paths) : paths, slots.default ? slots.default() : null]); };
  },
});
export const Logo = defineComponent({
  name: 'MontroLogo', props: { logo: { type: Array, required: true }, size: any, color: String, tile: { type: [Boolean, String], default: false }, label: { type: String, default: undefined } },
  setup(p) { const base = inject(KEY, null); return () => { const { logo, ...o } = p, l = drawLogo(logo, { ...(base && base.value.size ? { size: base.value.size } : {}), ...defined(o) }), mark = h('path', l.mark); return h('svg', l.svg, l.tile ? [h('rect', l.frame), h('g', { transform: INSET }, [mark])] : [mark]); }; },
});
/** Size, stroke, colour and language for every icon inside. Can be nested. */
export const IconDefaults = defineComponent({
  name: 'MontroDefaults', props: common,
  setup(p, { slots }) { const up = inject(KEY, null); provide(KEY, computed(() => ({ ...(up ? up.value : {}), ...defined(p) }))); return () => (slots.default ? slots.default() : null); },
});
/** Turns icon data into a component of its own: const Bot = component(AgentIcon). */
export function component(data, weights = {}) {
  const f = (_, { attrs, slots }) => { const camel = {}; for (const k in attrs) camel[k.replace(/-(\w)/g, (m, c) => (/^(aria|data)-/.test(k) ? m : c.toUpperCase()))] = attrs[k]; const [q, weight] = fromOther(camel); return isLogo(data) ? h(Logo, { ...q, logo: data }, slots) : h(Icon, { ...q, icon: weights[weight] || data }, slots); };
  f.displayName = Array.isArray(data) ? data[0] : 'localized'; f.inheritAttrs = false; return f;
}
export { localized } from './core.js';
