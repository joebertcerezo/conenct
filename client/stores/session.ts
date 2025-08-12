import { defineStore } from 'pinia'
import { useWs } from '@/composables/useWs'

export const useSessionStore = defineStore('session', {
  state: () => ({
    token: '',
    playerNumber: null as null | 1 | 2,
    name: ''
  }),
  actions: {
    setName(name: string) {
      this.name = name
      if (process.client) localStorage.setItem('c4_name', name)
    },
    restore() {
      if (!process.client) return
      const t = localStorage.getItem('c4_token')
      const n = localStorage.getItem('c4_name')
      if (t) this.token = t
      if (n) this.name = n
    },
    assign(token: string, player?: 1 | 2) {
      this.token = token
      if (player) this.playerNumber = player
      if (process.client) localStorage.setItem('c4_token', token)
    },
    sendCreate() {
      const { send } = useWs()
      send({ type: 'create', payload: { name: this.name } })
    },
    sendJoin(gameId: string) {
      const { send } = useWs()
      send({ type: 'join', payload: { gameId, name: this.name }, token: this.token || undefined })
    }
  }
})
