<script>
  import { getContext, setContext } from 'svelte';
  let { children, ...values } = $props();
  const up = getContext('montro.defaults');
  setContext('montro.defaults', () => ({ ...(up ? up() : {}), ...values }));
</script>

{@render children?.()}
