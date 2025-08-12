<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useSessionStore } from '@/stores/session'
import { useWs } from '@/composables/useWs'

const router = useRouter()
const session = useSessionStore()
const { connect, state } = useWs()
const joiningId = ref('')
const name = ref('')

function ensure() {
  connect()
  if (name.value) session.setName(name.value)
}

function createGame() {
  ensure()
  session.sendCreate()
}

function joinGame() {
  ensure()
  session.sendJoin(joiningId.value.trim())
}

watch(
  () => state.game?.id,
  (id) => {
    if (id) router.push(`/game/${id}`)
  },
)
</script>

<template>
  <div class="max-w-md mx-auto space-y-6">
    <div class="space-y-2">
      <label class="block text-sm font-medium">Display Name</label>
      <input
        v-model="name"
        placeholder="Anonymous"
        class="w-full px-3 py-2 rounded bg-slate-800 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>
    <div class="grid grid-cols-2 gap-4">
      <button
        @click="createGame"
        class="col-span-2 bg-indigo-600 hover:bg-indigo-500 transition text-white font-semibold py-2 rounded"
      >
        Create Game
      </button>
      <input
        v-model="joiningId"
        placeholder="Game ID"
        class="px-3 py-2 rounded bg-slate-800 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <button
        @click="joinGame"
        class="bg-green-600 hover:bg-green-500 transition text-white font-semibold py-2 rounded"
      >
        Join
      </button>
    </div>
    <p v-if="state.error" class="text-red-400 text-sm" role="alert">{{ state.error }}</p>
  </div>
</template>
