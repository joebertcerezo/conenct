import type { GameState, PlayerNumber } from '../../types/shared.js'
import { v4 as uuid } from 'uuid'

export class Game {
  id: string
  board: number[][]
  turn: PlayerNumber
  players: GameState['players']
  winner?: PlayerNumber | null
  isDraw = false
  lastMove?: { col: number; row: number; player: PlayerNumber }
  createdAt = Date.now()
  updatedAt = Date.now()
  tokens: Record<PlayerNumber, string | null> = { 1: null, 2: null }

  constructor(id?: string) {
    this.id = id || uuid().slice(0, 8)
    this.board = Array.from({ length: 6 }, () => Array(7).fill(0))
    this.turn = 1
    this.players = { 1: { id: uuid() }, 2: { id: uuid() } }
  }

  toState(): GameState {
    return {
      id: this.id,
      board: this.board.map(r => [...r]),
      turn: this.turn,
      players: this.players,
      winner: this.winner,
      isDraw: this.isDraw,
      lastMove: this.lastMove
    }
  }

  join(name: string | undefined, token?: string) {
    if (token) {
      const p = (Object.keys(this.tokens) as Array<string>).find(k => this.tokens[Number(k) as PlayerNumber] === token)
      if (p) {
        const pn = Number(p) as PlayerNumber
        if (name) this.players[pn].name = name
        return { player: pn, token }
      }
    }
    const freeKey = (Object.keys(this.tokens) as Array<string>).find(k => !this.tokens[Number(k) as PlayerNumber])
    if (!freeKey) throw new Error('ROOM_FULL')
    const free = Number(freeKey) as PlayerNumber
    const newToken = uuid()
    this.tokens[free] = newToken
    if (name) this.players[free].name = name
    return { player: free, token: newToken }
  }

  makeMove(player: PlayerNumber, col: number) {
    if (this.winner || this.isDraw) throw new Error('GAME_OVER')
    if (player !== this.turn) throw new Error('NOT_YOUR_TURN')
    if (col < 0 || col > 6) throw new Error('INVALID_COLUMN')
    const column = this.board.map(r => r[col])
    const rowIndex = column.lastIndexOf(0)
    if (rowIndex === -1) throw new Error('COLUMN_FULL')
    this.board[rowIndex][col] = player
    this.lastMove = { col, row: rowIndex, player }
    this.checkWin(rowIndex, col, player)
    if (!this.winner) this.checkDraw()
    if (!this.winner && !this.isDraw) this.turn = player === 1 ? 2 : 1
    this.updatedAt = Date.now()
  }

  private checkDraw() {
    if (this.board.every(row => row.every(c => c !== 0))) this.isDraw = true
  }

  private checkWin(row: number, col: number, player: PlayerNumber) {
    const dirs = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1]
    ] as const
    for (const [dr, dc] of dirs) {
      let count = 1
      count += this.countDir(row, col, dr, dc, player)
      count += this.countDir(row, col, -dr, -dc, player)
      if (count >= 4) {
        this.winner = player
        return
      }
    }
  }

  private countDir(r: number, c: number, dr: number, dc: number, p: PlayerNumber) {
    let k = 0
    while (true) {
      r += dr
      c += dc
      if (r < 0 || r >= 6 || c < 0 || c >= 7) break
      if (this.board[r][c] !== p) break
      k++
    }
    return k
  }
}

export function createGame() {
  return new Game()
}
