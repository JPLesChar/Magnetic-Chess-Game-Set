import React, { useState, useRef } from 'react';
import { BoardState, GameMode, BoardTheme, PieceType, PieceColor, WipeoutAnimationState } from '../types';
import { ChessPiece } from './ChessPiece';
import { THEMES } from '../utils/themeConfig';
import { sound } from '../utils/sound';

interface ChessBoardProps {
  board: BoardState;
  gameMode: GameMode;
  theme: BoardTheme;
  isFlipped: boolean; // false = White at bottom, true = Black at bottom
  mirrorTopPieces: boolean; // 180° rotation for top player's pieces
  wipeoutState: WipeoutAnimationState | null;
  selectedSquare: string | null;
  validMoves: string[]; // squares that are legal destinations
  checkSquare: string | null; // King square under check
  onSquareClick: (square: string) => void;
  onMovePiece: (from: string, to: string) => void;
  onPlacePiece: (square: string, type: PieceType, color: PieceColor) => void;
  onRemovePiece: (square: string) => void;
  selectedSpawnPiece: { type: PieceType; color: PieceColor } | null;
  interactionLocked?: boolean;
  movableColor?: PieceColor | null;
  lastMove?: { from: string; to: string } | null;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export const ChessBoard: React.FC<ChessBoardProps> = ({
  board,
  gameMode,
  theme,
  isFlipped,
  mirrorTopPieces,
  wipeoutState,
  selectedSquare,
  validMoves,
  checkSquare,
  onSquareClick,
  onMovePiece,
  onPlacePiece,
  onRemovePiece,
  selectedSpawnPiece,
  interactionLocked = false,
  movableColor = null,
  lastMove = null,
}) => {
  const themeConfig = THEMES[theme] || THEMES.walnut;
  const [dragOverSquare, setDragOverSquare] = useState<string | null>(null);
  const [draggedFromSquare, setDraggedFromSquare] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  // File and rank order based on perspective
  const displayFiles = isFlipped ? [...FILES].reverse() : FILES;
  const displayRanks = isFlipped ? [...RANKS].reverse() : RANKS;

  // Determine top player's color
  const topPlayerColor: PieceColor = isFlipped ? 'w' : 'b';

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, square: string) => {
    if (interactionLocked) {
      e.preventDefault();
      return;
    }
    const piece = board[square];
    if (!piece) return;
    if (gameMode === 'regular' && movableColor && piece.color !== movableColor) {
      e.preventDefault();
      return;
    }

    if (gameMode === 'regular' && selectedSquare !== square) {
      onSquareClick(square);
    }

    sound.playLift();
    setDraggedFromSquare(square);

    const dragData = {
      source: 'board',
      fromSquare: square,
      piece,
    };
    e.dataTransfer.setData('application/json', JSON.stringify(dragData));
    e.dataTransfer.effectAllowed = 'move';

    if (e.dataTransfer.setDragImage && e.currentTarget) {
      e.dataTransfer.setDragImage(e.currentTarget, 32, 32);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    // If dropped off the board in sandbox mode, remove the piece
    if (gameMode === 'sandbox' && draggedFromSquare) {
      const dropEffect = e.dataTransfer.dropEffect;
      if (dropEffect === 'none' || dropEffect === 'move') {
        if (boardRef.current) {
          const rect = boardRef.current.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          ) {
            onRemovePiece(draggedFromSquare);
            sound.playSnap();
          }
        }
      }
    }
    setDraggedFromSquare(null);
    setDragOverSquare(null);
  };

  const handleDragOver = (e: React.DragEvent, square: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSquare !== square) {
      setDragOverSquare(square);
    }
  };

  const handleDragLeave = (e: React.DragEvent, square: string) => {
    if (dragOverSquare === square) {
      setDragOverSquare(null);
    }
  };

  const handleDrop = (e: React.DragEvent, toSquare: string) => {
    e.preventDefault();
    setDragOverSquare(null);
    if (interactionLocked) return;
    const dataStr = e.dataTransfer.getData('application/json');
    if (!dataStr) return;

    try {
      const data = JSON.parse(dataStr);
      if (data.source === 'board') {
        const fromSquare = data.fromSquare;
        if (fromSquare === toSquare) return;

        if (gameMode === 'sandbox') {
          onMovePiece(fromSquare, toSquare);
        } else {
          // In Regular Play, only allowed if it's a valid move
          if (validMoves.includes(toSquare) || selectedSquare === fromSquare) {
            onMovePiece(fromSquare, toSquare);
          }
        }
      } else if (data.source === 'palette' && gameMode === 'sandbox') {
        onPlacePiece(toSquare, data.type, data.color);
      }
    } catch {
      // Fallback
    } finally {
      setDraggedFromSquare(null);
    }
  };

  return (
    <div className="relative select-none touch-pan-y w-full max-w-[min(calc(100vw-1rem),calc(64vh-30px),480px)] aspect-square mx-auto">
      {/* Borderless 8x8 Chessboard Matrix maximizing width on smartphones */}
      <div
        ref={boardRef}
        className="w-full h-full grid grid-cols-8 grid-rows-8 rounded-2xl overflow-hidden shadow-2xl border-2 sm:border-3 border-black/40 relative bg-black/20 touch-manipulation"
      >
        {displayRanks.map((rank, rIdx) =>
          displayFiles.map((file, fIdx) => {
            const square = `${file}${rank}`;
            const piece = board[square];
            const isLight = (fIdx + rIdx) % 2 === 0;

            const isSelected = selectedSquare === square;
            const isValidMove = validMoves.includes(square);
            const isCheck = checkSquare === square;
            const isDragOver = dragOverSquare === square;
            const isBeingDragged = draggedFromSquare === square;
            const isLastMoveSquare = Boolean(
              lastMove && (lastMove.from === square || lastMove.to === square)
            );
            const canDragPiece =
              !interactionLocked &&
              Boolean(piece) &&
              !(gameMode === 'regular' && movableColor && piece!.color !== movableColor);

            // Internal perimeter coordinate indicators
            const isLeftColumn = fIdx === 0; // Rank labels (1-8) along left edge
            const isBottomRow = rIdx === 7; // File labels (a-h) along bottom edge

            // Check wipeout anim piece
            const wipeAnim = wipeoutState?.isWiping
              ? wipeoutState.wipePieces.find((wp) => wp.fromSquare === square)
              : null;

            // Determine if this piece should be mirrored (upside down)
            const isTopPiece = Boolean(piece && piece.color === topPlayerColor);
            const shouldMirror = Boolean(mirrorTopPieces && isTopPiece);

            // Square styling
            let squareStyle = isLight
              ? `${themeConfig.lightSquare} ${themeConfig.lightSquareHover}`
              : `${themeConfig.darkSquare} ${themeConfig.darkSquareHover}`;

            if (isSelected) {
              squareStyle = isLight ? themeConfig.lightSquareSelected : themeConfig.darkSquareSelected;
            }

            const coordColorClass = isLight ? themeConfig.coordLight : themeConfig.coordDark;

            return (
              <div
                key={square}
                data-square={square}
                onClick={() => {
                  if (interactionLocked) return;
                  if (selectedSpawnPiece && gameMode === 'sandbox') {
                    onPlacePiece(square, selectedSpawnPiece.type, selectedSpawnPiece.color);
                  } else {
                    onSquareClick(square);
                  }
                }}
                onDragOver={(e) => handleDragOver(e, square)}
                onDragLeave={(e) => handleDragLeave(e, square)}
                onDrop={(e) => handleDrop(e, square)}
                className={`relative flex items-center justify-center transition-colors cursor-pointer select-none group ${squareStyle} ${
                  isCheck ? 'ring-4 ring-red-500 ring-inset bg-red-900/40 animate-pulse' : ''
                } ${
                  isDragOver ? 'ring-4 ring-amber-400 ring-inset brightness-125' : ''
                }`}
              >
                {/* Last Move Indicator */}
                {isLastMoveSquare && !isSelected && !isCheck && (
                  <div className="absolute inset-0 bg-amber-400/20 ring-1 ring-inset ring-amber-400/40 pointer-events-none" />
                )}
                {/* Internal Perimeter Coordinate: Rank number in top-left corner */}
                {isLeftColumn && (
                  <span
                    className={`absolute top-0.5 left-1 text-[9px] sm:text-xs font-mono font-bold leading-none select-none pointer-events-none z-15 ${coordColorClass}`}
                  >
                    {rank}
                  </span>
                )}

                {/* Internal Perimeter Coordinate: File letter in bottom-right corner */}
                {isBottomRow && (
                  <span
                    className={`absolute bottom-0.5 right-1 text-[9px] sm:text-xs font-mono font-bold leading-none select-none pointer-events-none z-15 uppercase ${coordColorClass}`}
                  >
                    {file}
                  </span>
                )}

                {/* Magnetic Core Inlay: Subtle recessed center dot */}
                <div
                  className={`absolute w-1.5 h-1.5 rounded-full opacity-20 group-hover:opacity-35 transition pointer-events-none ${
                    isLight ? 'bg-amber-950' : 'bg-amber-100'
                  }`}
                />

                {/* Magnetic Valid Move Destination Target Indicator */}
                {isValidMove && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    {piece ? (
                      <div className="w-[82%] h-[82%] rounded-full border-[3px] border-amber-400/85 animate-pulse shadow-[0_0_12px_rgba(251,191,36,0.6)]" />
                    ) : (
                      <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-amber-400/90 shadow-[0_0_10px_rgba(251,191,36,0.7)] animate-pulse" />
                    )}
                  </div>
                )}

                {/* The Chess Piece */}
                {piece && (
                  <div
                    draggable={canDragPiece}
                    onDragStart={(e) => handleDragStart(e, square)}
                    onDragEnd={handleDragEnd}
                    className={`w-full h-full flex items-center justify-center relative z-10 ${
                      isBeingDragged ? 'opacity-30 scale-90' : 'opacity-100'
                    } ${!canDragPiece ? 'cursor-default' : ''}`}
                  >
                    <ChessPiece
                      piece={piece}
                      isMirrored={shouldMirror}
                      isDragging={isBeingDragged}
                      wipeoutAnim={wipeAnim}
                    />
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Electromagnetic Wipeout Wave sweep visual */}
        {wipeoutState?.isWiping && (
          <div className="absolute inset-0 pointer-events-none z-40 bg-gradient-to-r from-transparent via-amber-300/40 to-transparent animate-[wipeSweep_0.65s_ease-out_forwards] backdrop-blur-[1px]" />
        )}
      </div>
    </div>
  );
};
