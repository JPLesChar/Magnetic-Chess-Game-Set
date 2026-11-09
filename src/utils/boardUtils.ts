import { BoardState, BoardPiece, PieceType, PieceColor } from '../types';

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1']; // standard top-to-bottom

let nextPieceId = 1;
export const createPiece = (type: PieceType, color: PieceColor): BoardPiece => ({
  id: `piece_${color}_${type}_${nextPieceId++}`,
  type,
  color,
});

/**
 * Standard 32-piece initial setup
 */
export const getInitialBoardState = (): BoardState => {
  const state: BoardState = {};

  // Clear all squares
  for (const f of FILES) {
    for (const r of RANKS) {
      state[`${f}${r}`] = null;
    }
  }

  // Black back rank
  state['a8'] = createPiece('r', 'b');
  state['b8'] = createPiece('n', 'b');
  state['c8'] = createPiece('b', 'b');
  state['d8'] = createPiece('q', 'b');
  state['e8'] = createPiece('k', 'b');
  state['f8'] = createPiece('b', 'b');
  state['g8'] = createPiece('n', 'b');
  state['h8'] = createPiece('r', 'b');

  // Black pawns
  for (const f of FILES) {
    state[`${f}7`] = createPiece('p', 'b');
  }

  // White pawns
  for (const f of FILES) {
    state[`${f}2`] = createPiece('p', 'w');
  }

  // White back rank
  state['a1'] = createPiece('r', 'w');
  state['b1'] = createPiece('n', 'w');
  state['c1'] = createPiece('b', 'w');
  state['d1'] = createPiece('q', 'w');
  state['e1'] = createPiece('k', 'w');
  state['f1'] = createPiece('b', 'w');
  state['g1'] = createPiece('n', 'w');
  state['h1'] = createPiece('r', 'w');

  return state;
};

/**
 * Empty board state
 */
export const getEmptyBoardState = (): BoardState => {
  const state: BoardState = {};
  for (const f of FILES) {
    for (const r of RANKS) {
      state[`${f}${r}`] = null;
    }
  }
  return state;
};

/**
 * Convert BoardState to FEN string if possible
 */
export const boardStateToFen = (board: BoardState, activeColor: 'w' | 'b' = 'w'): string => {
  const fenRanks: string[] = [];

  for (const r of RANKS) {
    let emptyCount = 0;
    let rankStr = '';

    for (const f of FILES) {
      const piece = board[`${f}${r}`];
      if (!piece) {
        emptyCount++;
      } else {
        if (emptyCount > 0) {
          rankStr += emptyCount.toString();
          emptyCount = 0;
        }
        const char = piece.type;
        rankStr += piece.color === 'w' ? char.toUpperCase() : char.toLowerCase();
      }
    }
    if (emptyCount > 0) {
      rankStr += emptyCount.toString();
    }
    fenRanks.push(rankStr);
  }

  // Determine basic castling rights or default '-'
  return `${fenRanks.join('/')} ${activeColor} KQkq - 0 1`;
};
