<script setup lang="ts">
import Cell from './Cell.vue'

const props = defineProps<{ cells: number[]; active: boolean; disabled: boolean }>()
const emit = defineEmits<{ play: [] }>()
</script>

<template>
  <button
    type="button"
    class="flex flex-col gap-1 focus:outline-none"
    :class="active ? 'ring-2 ring-indigo-400 rounded-md -m-1 p-1' : ''"
    :aria-disabled="disabled"
    @click="() => !disabled && emit('play')"
  >
    <Cell v-for="(cell, r) in cells" :key="r" :value="cell" />
  </button>
</template>
