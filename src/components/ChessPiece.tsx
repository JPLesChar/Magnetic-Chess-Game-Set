import React from 'react';
import { BoardPiece } from '../types';
import { PieceSvg } from './PieceSvg';

interface ChessPieceProps {
  piece: BoardPiece;
  isMirrored?: boolean;
  isDragging?: boolean;
  wipeoutAnim?: {
    dx: number;
    dy: number;
    rotate: number;
    delay: number;
  } | null;
  className?: string;
}

export const ChessPiece: React.FC<ChessPieceProps> = ({
  piece,
  isMirrored = false,
  isDragging = false,
  wipeoutAnim = null,
  className = '',
}) => {
  if (wipeoutAnim) {
    return (
      <div
        className="w-full h-full flex items-center justify-center transition-all duration-700 ease-out pointer-events-none"
        style={{
          transform: `translate3d(${wipeoutAnim.dx}px, ${wipeoutAnim.dy}px, 0) rotate(${wipeoutAnim.rotate}deg) scale(0.65)`,
          opacity: 0,
          transitionDelay: `${wipeoutAnim.delay}ms`,
        }}
      >
        <PieceSvg type={piece.type} color={piece.color} />
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex items-center justify-center transition-transform duration-200 cursor-grab active:cursor-grabbing ${
        isMirrored ? 'rotate-180' : ''
      } ${className}`}
    >
      <PieceSvg type={piece.type} color={piece.color} isDragging={isDragging} />
    </div>
  );
};
