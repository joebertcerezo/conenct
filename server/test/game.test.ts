import { describe, it, expect } from 'vitest'
import { Game } from '../src/game'

describe('Game logic', () => {
  it('detects horizontal win', () => {
    const g = new Game('test')
    g.makeMove(1, 0)
    g.makeMove(2, 0)
    g.makeMove(1, 1)
    g.makeMove(2, 1)
    g.makeMove(1, 2)
    g.makeMove(2, 2)
    g.makeMove(1, 3)
    expect(g.winner).toBe(1)
  })
})
