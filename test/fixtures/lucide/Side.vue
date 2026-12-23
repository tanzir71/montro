<script setup lang="ts">
import { ref } from 'vue'
import { Bell, Settings2 } from 'lucide-vue-next'
const open = ref(true)
</script>

<template><button @click="open = !open"><Bell :size="20" /><Settings2 v-if="open" /></button></template>
