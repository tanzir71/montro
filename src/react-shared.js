import { createElement as h, forwardRef } from 'react';
import { draw, drawLogo, isLogo, fromOther, INSET } from './core.js';
const NAMES = { 'stroke-width': 'strokeWidth', 'stroke-linejoin': 'strokeLinejoin', 'stroke-linecap': 'strokeLinecap', 'stroke-opacity': 'strokeOpacity', 'vector-effect': 'vectorEffect' };
const props = (o) => { const r = {}; for (const k in o) r[NAMES[k] || k] = o[k]; return r; };
const defined = (o) => { const r = {}; for (const k in o) if (o[k] !== undefined) r[k] = o[k]; return r; };

// useDefaults is a hook on the client and an empty function on the server.
export function make(useDefaults) {
  const Icon = forwardRef(function Icon({ icon, size, strokeWidth, absoluteStroke, color, accent, heading, shadow, quiet, label, mirror, lang, children, ...rest }, ref) {
    const i = draw(icon, defined({ size, strokeWidth, absoluteStroke, color, accent, heading, shadow, quiet, label, mirror, lang }), useDefaults());
    const paths = i.paths.map((p, k) => h('path', { key: k, ...props(p) }));
    return h('svg', { ref, ...i.svg, ...rest }, i.turn ? h('g', { transform: i.turn }, paths) : paths, children);
  });
  const Logo = forwardRef(function Logo({ logo, size, color, tile, label, ...rest }, ref) {
    const l = drawLogo(logo, defined({ size: size ?? useDefaults().size, color, tile, label })), mark = h('path', l.mark);
    return h('svg', { ref, ...l.svg, ...rest }, l.tile ? h('rect', props(l.frame)) : null, l.tile ? h('g', { transform: INSET }, mark) : mark);
  });
  /** Turns icon data into a component of its own: const Bot = component(AgentIcon). The migrate command uses it. */
  function component(data, weights = {}) {
    if (isLogo(data)) { const C = forwardRef(function MontroLogo(p, ref) { return h(Logo, { ref, ...fromOther(p)[0], logo: data }); }); C.displayName = data[0]; return C; }
    const C = forwardRef(function MontroIcon(p, ref) { const [q, weight] = fromOther(p); return h(Icon, { ref, ...q, icon: weights[weight] || data }); });
    C.displayName = Array.isArray(data) ? data[0] : 'localized'; return C;
  }
  return { Icon, Logo, component };
}
