<script>
  import { getContext } from 'svelte'; import { draw, FLIP } from '../core.js';
  let { icon, size, strokeWidth, absoluteStroke, color, label, mirror, lang, children, ...rest } = $props();
  const base = getContext('montro.defaults');
  const defined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const i = $derived(draw(icon, { ...(base ? base() : {}), ...defined({ size, strokeWidth, absoluteStroke, color, label, mirror, lang }) }));
</script>

<svg {...i.svg} {...rest}>{#if i.flip}<g transform={FLIP}>{#each i.paths as p}<path {...p} />{/each}</g>{:else}{#each i.paths as p}<path {...p} />{/each}{/if}{@render children?.()}</svg>
