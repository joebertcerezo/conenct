import { reactive } from 'vue'
import type { Envelope, GameState } from '../../types/shared'
import { useSessionStore } from '@/stores/session'

interface WsState { game: GameState | null; error: string | null; connected: boolean }

const state = reactive<WsState>({ game: null, error: null, connected: false })
let socket: WebSocket | null = null
let retries = 0
let manualClose = false

function connect() {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) return
  manualClose = false
  const url = useRuntimeConfig().public.wsUrl
  socket = new WebSocket(url)
  socket.onopen = () => {
    state.connected = true
    retries = 0
  }
  socket.onmessage = ev => {
    try {
      const msg: Envelope = JSON.parse(ev.data)
      handle(msg)
    } catch (e) {
      console.error('Invalid message', e)
    }
  }
  socket.onclose = () => {
    state.connected = false
    if (!manualClose) {
      const delay = Math.min(15000, 500 * 2 ** retries)
      retries++
      setTimeout(connect, delay)
    }
  }
  socket.onerror = () => {
    state.error = 'Connection error'
  }
}

function handle(msg: Envelope) {
  const session = useSessionStore()
  switch (msg.type) {
    case 'state':
      state.game = msg.payload.state
      state.error = null
      break
    case 'assigned':
      session.assign(msg.payload.token, msg.payload.player)
      break
    case 'error':
      state.error = msg.payload.message || 'Error'
      break
    case 'player_left':
      // could show notification
      break
  }
}

function send(envelope: Envelope) {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    state.error = 'Not connected'
    return
  }
  socket.send(JSON.stringify(envelope))
}

function sendMove(gameId: string, col: number) {
  const session = useSessionStore()
  send({ type: 'move', payload: { gameId, col }, token: session.token || undefined })
}

export function useWs() {
  return { connect, send, state, sendMove }
}
