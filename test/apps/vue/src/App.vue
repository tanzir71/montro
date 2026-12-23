<script setup lang="ts">
import { ref } from 'vue';
import { Icon, IconDefaults, Logo, component, localized } from '@tanziro/montro/vue';
import { AgentIcon, ArrowRightIcon, BoldIcon, BoldIcon_bn, ClockIcon } from '@tanziro/montro/line';
import { HeartIcon as HeartSolid } from '@tanziro/montro/solid'; import { HeartIcon } from '@tanziro/montro/duotone'; import { ClaudeLogo } from '@tanziro/montro/logos'; import { RagDiagram } from '@tanziro/montro/diagrams'; import { CarPiece } from '@tanziro/montro/pieces';
const Bold = localized(BoldIcon, { bn: BoldIcon_bn }), Bot = component(AgentIcon), Heart = component(HeartIcon, { fill: HeartSolid }), size = ref(20);
</script>

<template>
  <Icon id="plain" :icon="AgentIcon" /><Icon id="named" :icon="AgentIcon" label="Agent" :size="48" absolute-stroke class="big" @click="size++" />
  <IconDefaults :size="size" :stroke-width="2" lang="bn-BD"><Icon id="defaults" :icon="Bold" /><Icon id="own" :icon="Bold" lang="en" :size="16" /></IconDefaults>
  <div dir="rtl" id="rtl"><Icon id="arrow" :icon="ArrowRightIcon" /><Icon id="clock" :icon="ClockIcon" /><span dir="ltr"><Icon id="inner" :icon="ArrowRightIcon" /></span><Icon id="never" :icon="ArrowRightIcon" :mirror="false" /></div>
  <Icon id="always" :icon="ArrowRightIcon" mirror /><Logo id="logo" :logo="ClaudeLogo" tile color="brand" /><Bot id="bot" :size="18" absoluteStrokeWidth /><Heart id="fill" weight="fill" /><Heart id="duo" /><Icon id="rag" :icon="RagDiagram" accent="#3b4bd8" /><Icon id="car" :icon="CarPiece" :size="40" color="#46a66c" :heading="90" :shadow="false" />
</template>
