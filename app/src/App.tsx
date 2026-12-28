import type { Square } from 'chess.js'
import { useState } from 'react'
import Board from './components/Board'
import { GLYPHS, NAMES } from './components/pieces'
import { useChessGame } from './game/useChessGame'

type Move = { from: Square; to: Square }
const PROMOTIONS = ['q', 'r', 'b', 'n'] as const

export default function App() {
  const { chess, status, move, undo, reset, end } = useChessGame()
  const [selected, setSelected] = useState<Square | null>(null)
  const [promotion, setPromotion] = useState<Move | null>(null)
  const [confirm, setConfirm] = useState<'resign' | 'draw' | null>(null)
  const [flipped, setFlipped] = useState(false)

  const legal = selected ? chess.moves({ square: selected, verbose: true }) : []
  const history = chess.history()

  const clear = () => {
    setSelected(null)
    setPromotion(null)
    setConfirm(null)
  }

  const select = (square: Square) => {
    if (status.over || promotion) return
    const chosen = legal.find((m) => m.to === square)
    if (selected && chosen) {
      if (chosen.promotion) return setPromotion({ from: selected, to: square })
      move(selected, square)
      return clear()
    }
    setSelected(chess.get(square)?.color === chess.turn() ? square : null)
  }

  const accept = () => {
    end(confirm === 'resign' ? { type: 'resign', winner: chess.turn() === 'w' ? 'b' : 'w' } : { type: 'agreement' })
    clear()
  }

  return (
    <main>
      <Board
        chess={chess}
        flipped={flipped}
        selected={selected}
        targets={legal.map((m) => m.to)}
        onSelect={select}
      />
      <aside>
        <h1>Chess</h1>
        <p className={status.over ? 'status over' : 'status'} role="status">{status.message}</p>

        {promotion && (
          <div className="panel">
            <span>Promote to:</span>
            {PROMOTIONS.map((p) => (
              <button key={p} aria-label={NAMES[p]} onClick={() => { move(promotion.from, promotion.to, p); clear() }}>
                {GLYPHS[p]}
              </button>
            ))}
            <button onClick={clear}>Cancel</button>
          </div>
        )}

        {confirm && (
          <div className="panel">
            <span>{confirm === 'resign' ? 'Resign this game?' : 'Do both players agree to a draw?'}</span>
            <button onClick={accept}>Yes</button>
            <button onClick={clear}>No</button>
          </div>
        )}

        <div className="controls">
          <button onClick={() => { reset(); clear() }}>New game</button>
          <button onClick={() => { undo(); clear() }} disabled={!history.length}>Undo</button>
          <button onClick={() => setFlipped(!flipped)}>Flip board</button>
          <button onClick={() => setConfirm('draw')} disabled={status.over}>Draw</button>
          <button onClick={() => setConfirm('resign')} disabled={status.over}>Resign</button>
        </div>

        <ol className="moves">
          {Array.from({ length: Math.ceil(history.length / 2) }, (_, i) => (
            <li key={i}>
              <span>{history[i * 2]}</span>
              <span>{history[i * 2 + 1]}</span>
            </li>
          ))}
        </ol>
      </aside>
    </main>
  )
}
