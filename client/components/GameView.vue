<script setup lang="ts">
import { computed } from 'vue'
import Board from '@/components/Board.vue'
import { useSessionStore } from '@/stores/session'
import type { GameState } from '../../types/shared'
import { useWs } from '@/composables/useWs'

const props = defineProps<{ game?: GameState | null }>()
const session = useSessionStore()
const { state } = useWs()

const status = computed(() => {
  if (!props.game) return 'Waiting...'
  if (props.game.winner) return `Player ${props.game.winner} wins!`
  if (props.game.isDraw) return 'Draw'
  return props.game.turn === session.playerNumber ? 'Your turn' : `Player ${props.game.turn}'s turn`
})
</script>

<template>
  <div v-if="game" class="space-y-4">
    <div class="flex items-center gap-4 flex-wrap">
      <div class="text-sm bg-slate-800 px-3 py-1 rounded">Game: {{ game.id }}</div>
      <div class="text-sm" :class="{ 'text-green-400': status.includes('Your') }">{{ status }}</div>
    </div>
    <Board :game="game" />
    <div class="text-xs text-slate-400">Player 1: Red • Player 2: Yellow</div>
    <p v-if="state.error" class="text-red-400 text-sm" role="alert">{{ state.error }}</p>
    <div v-if="game.winner || game.isDraw" class="pt-2">
      <button
        type="button"
        @click="session.sendCreate()"
        class="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-400"
        aria-label="Start a new game"
      >
        New Game
      </button>
    </div>
  </div>
  <div v-else class="text-center py-20 opacity-70">No game state yet...</div>
</template>
