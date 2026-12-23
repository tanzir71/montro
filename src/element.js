// <montro-icon name="agent" size="20"></montro-icon>, for pages without a framework.
// Register the icons you use first, so only those are in your bundle: register(AgentIcon, ClockIcon)
// Diagrams and pieces are named with their kind: <montro-icon name="diagram:rag">, <montro-icon name="piece:car" heading="90">
import { toSvg } from './svg.js'; import { isLogo } from './core.js';
const known = new Map(), live = new Set();
export function register(...items) {
  for (const i of Array.isArray(items[0]) && Array.isArray(items[0][0]) ? items[0] : items) known.set((isLogo(i) ? 'logo:' : i[4] === 96 ? 'diagram:' : i[4] === 32 ? 'piece:' : '') + (Array.isArray(i) ? i[0] : i.icon[0]), i);
  for (const el of live) el.render();
}
const Base = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;
export class MontroIcon extends Base {
  static observedAttributes = ['name', 'size', 'stroke-width', 'absolute-stroke', 'color', 'accent', 'heading', 'shadow', 'quiet', 'label', 'mirror', 'tile', 'lang'];
  #icon; get icon() { return this.#icon; } set icon(v) { this.#icon = v; this.render(); }
  connectedCallback() { live.add(this); if (!this.style.display) this.style.display = 'inline-flex'; this.render(); }
  disconnectedCallback() { live.delete(this); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() {
    const a = (k) => this.getAttribute(k) ?? undefined, i = this.#icon || known.get(a('name')); if (!i) return;
    const size = a('size'), o = { size: size && /^\d+(\.\d+)?$/.test(size) ? +size : size, strokeWidth: a('stroke-width') && +a('stroke-width'), absoluteStroke: this.hasAttribute('absolute-stroke') || undefined, color: a('color'), accent: a('accent'), heading: a('heading') && +a('heading'), shadow: a('shadow') === undefined ? undefined : a('shadow') !== 'false', quiet: this.hasAttribute('quiet') ? a('quiet') || true : undefined, label: a('label'), lang: a('lang'), tile: this.hasAttribute('tile') ? a('tile') || true : undefined, mirror: a('mirror') === undefined ? undefined : a('mirror') !== 'false' };
    for (const k in o) if (o[k] === undefined) delete o[k];
    this.innerHTML = toSvg(i, o);
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('montro-icon')) customElements.define('montro-icon', MontroIcon);
