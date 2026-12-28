import type { Square } from 'chess.js'
import { useEffect, useMemo, useState } from 'react'
import { type Ending, getStatus, loadGame } from './status'

const KEY = 'chess-game'
type Saved = { pgn: string; ending: Ending }

function restore(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '') as Saved
    loadGame(saved.pgn)
    return saved
  } catch {
    return { pgn: '', ending: null }
  }
}

export function useChessGame() {
  const [game, setGame] = useState<Saved>(restore)
  const chess = useMemo(() => loadGame(game.pgn), [game.pgn])
  const status = getStatus(chess, game.ending)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(game))
    } catch {
      // Storage is optional; the game still works without it.
    }
  }, [game])

  return {
    chess,
    status,
    move(from: Square, to: Square, promotion?: string) {
      if (status.over) return
      const next = loadGame(game.pgn)
      next.move({ from, to, promotion })
      setGame({ pgn: next.pgn(), ending: null })
    },
    undo() {
      const next = loadGame(game.pgn)
      next.undo()
      setGame({ pgn: next.pgn(), ending: null })
    },
    reset: () => setGame({ pgn: '', ending: null }),
    end: (ending: Ending) => setGame({ ...game, ending }),
  }
}
