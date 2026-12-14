import { Chess, Move } from 'chess.js';
import { PieceType } from '../types';

const PIECE_VALUES: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const CENTER_SQUARES = new Set(['d4', 'd5', 'e4', 'e5']);
const EXTENDED_CENTER = new Set([
  'c3', 'd3', 'e3', 'f3',
  'c4', 'f4',
  'c5', 'f5',
  'c6', 'd6', 'e6', 'f6',
]);

/**
 * Selects an easy-level legal chess move.
 * Balances basic capture awareness and checkmate spotting with high randomness
 * and occasional beginner-like inaccuracies so casual players can compete and win.
 */
export function chooseEasyBotMove(chess: Chess): Move | null {
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) return null;

  // Avoid random non-queen promotions when picking randomly
  const sensibleMoves = legalMoves.filter(
    (m) => !m.promotion || m.promotion === 'q'
  );
  const pool = sensibleMoves.length > 0 ? sensibleMoves : legalMoves;

  // Take immediate checkmate if available
  const mateMove = pool.find((m) => m.san.includes('#'));
  if (mateMove) return mateMove;

  // ~30% of the time, pick a completely random legal move for natural easy-level variety
  if (Math.random() < 0.3) {
    return pool[Math.floor(Math.random() * pool.length)];
  }

  let bestMove = pool[0];
  let bestScore = -Infinity;

  const sim = new Chess(chess.fen());

  for (const move of pool) {
    let score = 0;

    // 1. Reward captures proportionally (with modest weight)
    if (move.captured) {
      const capturedValue = PIECE_VALUES[move.captured as PieceType] || 0;
      score += capturedValue * 0.85;
    }

    // 2. Reward pawn promotion to queen
    if (move.promotion === 'q') {
      score += 5;
    }

    // 3. Light check bonus
    if (move.san.includes('+')) {
      score += 0.35;
    }

    // 4. Gentle center preference for natural opening development
    if (CENTER_SQUARES.has(move.to)) {
      score += 0.3;
    } else if (EXTENDED_CENTER.has(move.to)) {
      score += 0.15;
    }

    // 5. Partial 1-ply safety check so the bot doesn't gift pieces every move,
    //    but only discounted so occasional blunders still occur at Easy difficulty.
    try {
      const executed = sim.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion,
      });
      if (executed) {
        const oppMoves = sim.moves({ verbose: true });
        const canBeCaptured = oppMoves.some((om) => om.to === move.to);
        if (canBeCaptured) {
          const movedValue = PIECE_VALUES[move.piece as PieceType] || 0;
          score -= movedValue * 0.55;
        }
        sim.undo();
      }
    } catch {
      // Ignore simulation fallback
    }

    // 6. Significant randomness so play feels varied and beatable
    score += (Math.random() - 0.5) * 3.6;

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}
