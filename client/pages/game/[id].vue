<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GameView from '@/components/GameView.vue'
import { useSessionStore } from '@/stores/session'
import { useWs } from '@/composables/useWs'

const route = useRoute()
const router = useRouter()
const id = route.params.id as string
const session = useSessionStore()
const { connect, state } = useWs()

onMounted(() => {
  if (!session.token) {
    session.restore()
  }
  connect()
  if (session.playerNumber === null) {
    session.sendJoin(id)
  }
})

watch(
  () => state.game?.id,
  (v) => {
    if (v && v !== id) router.replace(`/game/${v}`)
  },
)
</script>

<template>
  <div>
    <GameView :game="state.game" />
  </div>
</template>
