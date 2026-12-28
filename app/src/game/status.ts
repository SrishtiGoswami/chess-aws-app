import { Chess, type Color } from 'chess.js'

export type Ending = { type: 'resign'; winner: Color } | { type: 'agreement' } | null

export const colorName = (color: Color) => (color === 'w' ? 'White' : 'Black')

export function loadGame(pgn: string): Chess {
  const chess = new Chess()
  if (pgn) chess.loadPgn(pgn)
  return chess
}

export function getStatus(chess: Chess, ending: Ending = null) {
  const over = (message: string) => ({ over: true, message })

  if (ending?.type === 'resign') return over(`${colorName(ending.winner)} wins by resignation`)
  if (ending?.type === 'agreement') return over('Draw by agreement')
  if (chess.isCheckmate()) {
    return over(`Checkmate. ${colorName(chess.turn() === 'w' ? 'b' : 'w')} wins`)
  }
  if (chess.isStalemate()) return over('Draw by stalemate')
  if (chess.isInsufficientMaterial()) return over('Draw by insufficient material')
  if (chess.isThreefoldRepetition()) return over('Draw by threefold repetition')
  if (chess.isDraw()) return over('Draw by the fifty-move rule')

  const check = chess.inCheck() ? ' (in check)' : ''
  return { over: false, message: `${colorName(chess.turn())} to move${check}` }
}
