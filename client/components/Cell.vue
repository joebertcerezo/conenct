<script setup lang="ts">
const props = defineProps<{ value: number }>()
</script>

<template>
  <div
    class="w-12 h-12 rounded-full flex items-center justify-center transition-all"
    :class="{
      'bg-red-500 shadow-red-500/50 shadow': value === 1,
      'bg-yellow-400 shadow-yellow-400/40 shadow': value === 2,
      'bg-slate-700': value === 0,
    }"
    role="gridcell"
  />
</template>
