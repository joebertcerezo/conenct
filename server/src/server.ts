import { WebSocketServer, WebSocket } from 'ws'
import { createGame, Game } from './game.js'
import type { Envelope, PlayerNumber } from '../../types/shared.js'

const PORT = Number(process.env.SERVER_PORT) || 8080
const wss = new WebSocketServer({ port: PORT })

interface ClientMeta { gameId?: string; player?: PlayerNumber; token?: string }
const clients = new WeakMap<WebSocket, ClientMeta>()
const games = new Map<string, Game>()

setInterval(() => {
  const now = Date.now()
  for (const [id, g] of games) {
    if (now - g.updatedAt > 10 * 60 * 1000) {
      games.delete(id)
    }
  }
}, 60_000)

function send(ws: WebSocket, msg: Envelope) {
  ws.send(JSON.stringify(msg))
}

function broadcast(game: Game, msg: Envelope) {
  for (const client of wss.clients) {
    const meta = clients.get(client)
    if (meta?.gameId === game.id && client.readyState === WebSocket.OPEN) {
      send(client, msg)
    }
  }
}

function stateEnvelope(game: Game): Envelope {
  return { type: 'state', payload: { state: game.toState() } }
}

function errorEnvelope(code: string, message?: string): Envelope {
  return { type: 'error', payload: { code, message: message || code } }
}

wss.on('connection', ws => {
  clients.set(ws, {})
  ws.on('message', raw => {
    let msg: Envelope
    try {
      msg = JSON.parse(raw.toString())
    } catch {
      send(ws, errorEnvelope('BAD_JSON', 'Invalid JSON'))
      return
    }
    handle(ws, msg)
  })
  ws.on('close', () => {
    const meta = clients.get(ws)
    if (meta?.gameId && meta.player) {
      const game = games.get(meta.gameId)
      if (game) broadcast(game, { type: 'player_left', payload: { player: meta.player } })
    }
  })
})

function handle(ws: WebSocket, msg: Envelope) {
  const meta = clients.get(ws)!
  try {
    switch (msg.type) {
      case 'create': {
        const game = createGame()
        games.set(game.id, game)
        const join = game.join(msg.payload?.name)
        meta.gameId = game.id
        meta.player = join.player
        meta.token = join.token
        send(ws, { type: 'assigned', payload: { player: join.player, token: join.token } })
        send(ws, stateEnvelope(game))
        break
      }
      case 'join': {
        const id = msg.payload?.gameId
        if (!id) throw new Error('MISSING_GAME_ID')
        const game = games.get(id)
        if (!game) throw new Error('GAME_NOT_FOUND')
        const join = game.join(msg.payload?.name, msg.token)
        meta.gameId = game.id
        meta.player = join.player
        meta.token = join.token
        send(ws, { type: 'assigned', payload: { player: join.player, token: join.token } })
        broadcast(game, stateEnvelope(game))
        break
      }
      case 'move': {
        const { gameId, col } = msg.payload || {}
        if (typeof col !== 'number') throw new Error('MISSING_COLUMN')
        if (!gameId) throw new Error('MISSING_GAME_ID')
        const game = games.get(gameId)
        if (!game) throw new Error('GAME_NOT_FOUND')
        if (meta.gameId !== gameId) throw new Error('NOT_IN_GAME')
        if (!meta.player) throw new Error('NOT_JOINED')
        game.makeMove(meta.player, col)
        broadcast(game, stateEnvelope(game))
        break
      }
      case 'ping':
        send(ws, { type: 'pong' })
        break
      default:
        send(ws, errorEnvelope('UNKNOWN_TYPE', 'Unknown message type'))
    }
  } catch (e: any) {
    send(ws, errorEnvelope(e.message || 'ERROR'))
  }
}

console.log('Connect4 WebSocket server listening on', PORT)
