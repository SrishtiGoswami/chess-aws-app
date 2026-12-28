import type { Chess, Square } from 'chess.js'
import { colorName } from '../game/status'
import { GLYPHS, NAMES } from './pieces'

type Props = {
  chess: Chess
  flipped: boolean
  selected: Square | null
  targets: Square[]
  onSelect: (square: Square) => void
}

const FILES = 'abcdefgh'

export default function Board({ chess, flipped, selected, targets, onSelect }: Props) {
  const squares = Array.from({ length: 64 }, (_, i) => {
    const index = flipped ? 63 - i : i
    const file = index % 8
    const rank = 8 - Math.floor(index / 8)
    return { square: `${FILES[file]}${rank}` as Square, dark: (file + rank) % 2 === 1 }
  })
  const last = chess.history({ verbose: true }).at(-1)

  return (
    <div className="board">
      {squares.map(({ square, dark }) => {
        const piece = chess.get(square)
        const inCheck = chess.inCheck() && piece?.type === 'k' && piece.color === chess.turn()
        const classes = [
          'square',
          dark ? 'dark' : 'light',
          (last?.from === square || last?.to === square) && 'last',
          selected === square && 'selected',
          targets.includes(square) && (piece ? 'capture' : 'target'),
          inCheck && 'check',
        ]
        const label = piece ? `${square}, ${colorName(piece.color)} ${NAMES[piece.type]}` : square

        return (
          <button
            key={square}
            className={classes.filter(Boolean).join(' ')}
            aria-label={label}
            onClick={() => onSelect(square)}
          >
            {piece && <span className={`piece ${piece.color}`}>{GLYPHS[piece.type]}</span>}
          </button>
        )
      })}
    </div>
  )
}
