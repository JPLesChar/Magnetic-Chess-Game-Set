export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';

export interface BoardPiece {
  id: string; // unique identifier for animations and keys
  type: PieceType;
  color: PieceColor;
}

export type BoardState = Record<string, BoardPiece | null>;

export type GameMode = 'sandbox' | 'regular';

export type BoardTheme = 'walnut' | 'slate' | 'rosewood';

export interface WipeoutAnimationState {
  isWiping: boolean;
  wipePieces: Array<{
    id: string;
    type: PieceType;
    color: PieceColor;
    fromSquare: string;
    dx: number;
    dy: number;
    rotate: number;
    delay: number;
  }>;
}

export interface MoveRecord {
  san: string;
  from: string;
  to: string;
  piece: PieceType;
  color: PieceColor;
  captured?: PieceType;
}
