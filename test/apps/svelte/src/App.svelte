<script lang="ts">
  import { Icon, IconDefaults, Logo, localized } from '@tanziro/montro/svelte';
  import { AgentIcon, ArrowRightIcon, BoldIcon, BoldIcon_bn, ClockIcon } from '@tanziro/montro/line'; import { ClaudeLogo } from '@tanziro/montro/logos'; import { RagDiagram } from '@tanziro/montro/diagrams'; import { CarPiece } from '@tanziro/montro/pieces';
  const Bold = localized(BoldIcon, { bn: BoldIcon_bn }); let size = $state(20);
</script>

<Icon id="plain" icon={AgentIcon} /><Icon id="named" icon={AgentIcon} label="Agent" size={48} absoluteStroke class="big" onclick={() => size++} />
<IconDefaults {size} strokeWidth={2} lang="bn-BD"><Icon id="defaults" icon={Bold} /><Icon id="own" icon={Bold} lang="en" size={16} /></IconDefaults>
<div dir="rtl" id="rtl"><Icon id="arrow" icon={ArrowRightIcon} /><Icon id="clock" icon={ClockIcon} /><span dir="ltr"><Icon id="inner" icon={ArrowRightIcon} /></span><Icon id="never" icon={ArrowRightIcon} mirror={false} /></div>
<Icon id="always" icon={ArrowRightIcon} mirror /><Logo id="logo" logo={ClaudeLogo} tile color="brand" /><Icon id="rag" icon={RagDiagram} accent="#3b4bd8" /><Icon id="car" icon={CarPiece} size={40} color="#46a66c" heading={90} shadow={false} />
