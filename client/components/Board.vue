<script setup lang="ts">
import Column from './Column.vue'
import type { GameState } from '../../types/shared'
import { useWs } from '@/composables/useWs'
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps<{ game: GameState }>()
const { sendMove } = useWs()
const focusedCol = ref(0)

function move(col: number) {
  if (props.game.winner || props.game.isDraw) return
  sendMove(props.game.id, col)
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') focusedCol.value = (focusedCol.value + 6) % 7
  else if (e.key === 'ArrowRight') focusedCol.value = (focusedCol.value + 1) % 7
  else if (e.key === 'Enter' || e.key === ' ') move(focusedCol.value)
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
})

onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div
    class="inline-block bg-slate-800 p-3 rounded-lg shadow-lg"
    role="grid"
    aria-label="Connect 4 board"
  >
    <div class="flex gap-1">
      <Column
        v-for="c in 7"
        :key="c - 1"
        :cells="props.game.board.map((r) => r[c - 1])"
        :active="c - 1 === focusedCol"
        :disabled="props.game.winner || props.game.isDraw"
        @play="() => move(c - 1)"
      />
    </div>
  </div>
</template>
