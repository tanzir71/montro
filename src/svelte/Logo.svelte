<script>
  import { getContext } from 'svelte'; import { drawLogo, INSET } from '../core.js';
  let { logo, size, color, tile = false, label, ...rest } = $props();
  const base = getContext('montro.defaults');
  const defined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const l = $derived(drawLogo(logo, defined({ size: size ?? (base ? base().size : undefined), color, tile, label })));
</script>

<svg {...l.svg} {...rest}>{#if l.tile}<rect {...l.frame} /><g transform={INSET}><path {...l.mark} /></g>{:else}<path {...l.mark} />{/if}</svg>
