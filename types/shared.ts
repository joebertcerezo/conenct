export type PlayerNumber = 1 | 2

export interface PlayerInfo { id: string; name?: string }

export interface GameState {
  id: string
  board: number[][]
  turn: PlayerNumber
  players: { 1: PlayerInfo; 2: PlayerInfo }
  winner?: PlayerNumber | null
  isDraw: boolean
  lastMove?: { col: number; row: number; player: PlayerNumber }
}

export interface Envelope {
  type: string
  requestId?: string
  payload?: any
  token?: string
}
