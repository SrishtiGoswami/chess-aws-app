import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { getStatus, loadGame } from './status'

const play = (moves: string) => {
  const chess = new Chess()
  moves.split(' ').forEach((move) => chess.move(move))
  return chess
}
const message = (chess: Chess) => getStatus(chess).message

describe('game endings', () => {
  it('detects checkmate', () => {
    expect(message(play('f3 e5 g4 Qh4'))).toBe('Checkmate. Black wins')
  })
  it('detects stalemate', () => {
    expect(message(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'))).toBe('Draw by stalemate')
  })
  it('detects insufficient material', () => {
    expect(message(new Chess('8/8/4k3/8/8/3NK3/8/8 w - - 0 1'))).toContain('insufficient')
  })
  it('detects threefold repetition after a reload', () => {
    const chess = play('Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8')
    expect(message(loadGame(chess.pgn()))).toContain('threefold')
  })
  it('detects the fifty-move rule', () => {
    expect(message(new Chess('4k3/8/8/8/8/8/R7/4K3 w - - 100 80'))).toContain('fifty')
  })
  it('handles resignation', () => {
    expect(getStatus(new Chess(), { type: 'resign', winner: 'b' }).over).toBe(true)
  })
})

describe('special moves', () => {
  it('allows castling', () => {
    expect(play('e4 e5 Nf3 Nc6 Bc4 Bc5 O-O').get('f1')?.type).toBe('r')
  })
  it('allows en passant', () => {
    expect(play('e4 a6 e5 d5 exd6').get('d5')).toBeUndefined()
  })
  it('allows underpromotion', () => {
    const chess = new Chess('8/P6k/8/8/8/8/7K/8 w - - 0 1')
    chess.move({ from: 'a7', to: 'a8', promotion: 'n' })
    expect(chess.get('a8')?.type).toBe('n')
  })
  it('rejects illegal moves', () => {
    expect(() => new Chess().move({ from: 'e2', to: 'e5' })).toThrow()
  })
})
