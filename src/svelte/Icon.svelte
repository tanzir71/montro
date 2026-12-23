<script>
  import { getContext } from 'svelte'; import { draw } from '../core.js';
  let { icon, size, strokeWidth, absoluteStroke, color, accent, heading, shadow, quiet, label, mirror, lang, children, ...rest } = $props();
  const base = getContext('montro.defaults');
  const defined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const i = $derived(draw(icon, defined({ size, strokeWidth, absoluteStroke, color, accent, heading, shadow, quiet, label, mirror, lang }), base ? base() : {}));
</script>

<svg {...i.svg} {...rest}>{#if i.turn}<g transform={i.turn}>{#each i.paths as p}<path {...p} />{/each}</g>{:else}{#each i.paths as p}<path {...p} />{/each}{/if}{@render children?.()}</svg>
