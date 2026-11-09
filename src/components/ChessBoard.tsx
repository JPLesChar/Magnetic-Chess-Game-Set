import React, { useState, useRef } from 'react';
import { BoardState, BoardPiece, GameMode, BoardTheme, PieceType, PieceColor, WipeoutAnimationState } from '../types';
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
}) => {
  const themeConfig = THEMES[theme] || THEMES.walnut;
  const [dragOverSquare, setDragOverSquare] = useState<string | null>(null);
  const [draggedFromSquare, setDraggedFromSquare] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  // File and rank order based on perspective
  const displayFiles = isFlipped ? [...FILES].reverse() : FILES;
  const displayRanks = isFlipped ? [...RANKS].reverse() : RANKS;

  // Determine top player's color
  // When not flipped: White is bottom (ranks 1-2), Black is top (ranks 7-8). Top color is 'b'.
  // When flipped: Black is bottom, White is top. Top color is 'w'.
  const topPlayerColor: PieceColor = isFlipped ? 'w' : 'b';

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, square: string) => {
    const piece = board[square];
    if (!piece) return;

    sound.playLift();
    setDraggedFromSquare(square);

    const dragData = {
      source: 'board',
      fromSquare: square,
      piece,
    };
    e.dataTransfer.setData('application/json', JSON.stringify(dragData));
    e.dataTransfer.effectAllowed = 'move';

    // Transparent drag ghost image or custom styling
    if (e.dataTransfer.setDragImage && e.currentTarget) {
      e.dataTransfer.setDragImage(e.currentTarget, 32, 32);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    // If dropped off the board in sandbox mode, remove the piece
    if (gameMode === 'sandbox' && draggedFromSquare) {
      const dropEffect = e.dataTransfer.dropEffect;
      if (dropEffect === 'none' || dropEffect === 'move') {
        // check if outside the board bounding box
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
        // Dropped from palette
        onPlacePiece(toSquare, data.type, data.color);
      }
    } catch {
      // Fallback
    } finally {
      setDraggedFromSquare(null);
    }
  };

  return (
    <div className="relative select-none touch-pan-y w-full max-w-fit mx-auto">
      {/* Outer Artisanal Frame / Chamfered Border */}
      <div
        ref={boardRef}
        className={`relative p-2 sm:p-5 md:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-br ${themeConfig.frameBg} ${themeConfig.frameShadow} border-2 sm:border-4 transition-all duration-300 max-w-full`}
        style={{ borderColor: themeConfig.frameBorder }}
      >
        {/* Brass/Metallic corner accent studs */}
        <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 shadow-md border border-amber-900/50 flex items-center justify-center">
          <div className="w-1 h-0.5 bg-black/40 rotate-45" />
        </div>
        <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 shadow-md border border-amber-900/50 flex items-center justify-center">
          <div className="w-1 h-0.5 bg-black/40 -rotate-45" />
        </div>
        <div className="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 shadow-md border border-amber-900/50 flex items-center justify-center">
          <div className="w-1 h-0.5 bg-black/40 -rotate-45" />
        </div>
        <div className="absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 shadow-md border border-amber-900/50 flex items-center justify-center">
          <div className="w-1 h-0.5 bg-black/40 rotate-45" />
        </div>

        {/* Top File Coordinates (Laser Engraved) */}
        <div className="grid grid-cols-8 pb-1 px-0.5 text-center">
          {displayFiles.map((file) => (
            <span
              key={`top-${file}`}
              className={`text-[9px] sm:text-xs font-mono font-bold tracking-widest uppercase opacity-75 ${themeConfig.coordColor}`}
            >
              {file}
            </span>
          ))}
        </div>

        {/* Center Grid with Side Rank Coordinates */}
        <div className="flex items-center">
          {/* Left Rank Coordinates */}
          <div className="flex flex-col justify-around pr-1 sm:pr-2 text-center h-[min(calc(100vw-3.2rem),calc(52vh-40px),330px)] sm:h-[440px] md:h-[500px] lg:h-[560px]">
            {displayRanks.map((rank) => (
              <span
                key={`left-${rank}`}
                className={`text-[9px] sm:text-xs font-mono font-bold opacity-75 ${themeConfig.coordColor}`}
              >
                {rank}
              </span>
            ))}
          </div>

          {/* The 8x8 Chessboard Matrix */}
          <div
            className="grid grid-cols-8 grid-rows-8 w-[min(calc(100vw-3.2rem),calc(52vh-40px),330px)] h-[min(calc(100vw-3.2rem),calc(52vh-40px),330px)] sm:w-[440px] sm:h-[440px] md:w-[500px] md:h-[500px] lg:w-[560px] lg:h-[560px] rounded-xl overflow-hidden shadow-2xl border-2 border-black/40 relative bg-black/20 touch-manipulation"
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

                // Check wipeout anim piece
                const wipeAnim = wipeoutState?.isWiping
                  ? wipeoutState.wipePieces.find((wp) => wp.fromSquare === square)
                  : null;

                // Determine if this piece should be mirrored (upside down)
                // When mirrorTopPieces is active, mirror top player's pieces!
                const isTopPiece = Boolean(piece && piece.color === topPlayerColor);
                const shouldMirror = Boolean(mirrorTopPieces && isTopPiece);

                // Color styling
                let squareStyle = isLight
                  ? `${themeConfig.lightSquare} ${themeConfig.lightSquareHover}`
                  : `${themeConfig.darkSquare} ${themeConfig.darkSquareHover}`;

                if (isSelected) {
                  squareStyle = isLight ? themeConfig.lightSquareSelected : themeConfig.darkSquareSelected;
                }

                return (
                  <div
                    key={square}
                    data-square={square}
                    onClick={() => {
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
                      isDragOver
                        ? 'ring-4 ring-amber-400 ring-inset brightness-125'
                        : ''
                    }`}
                  >
                    {/* Magnetic Core Inlay: Subtle recessed center dot inside each square */}
                    <div
                      className={`absolute w-1.5 h-1.5 rounded-full opacity-25 group-hover:opacity-40 transition pointer-events-none ${
                        isLight ? 'bg-amber-950' : 'bg-amber-100'
                      }`}
                    />

                    {/* Magnetic Valid Move Destination Target Indicator */}
                    {isValidMove && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                        {piece ? (
                          // Capture ring target
                          <div className="w-[82%] h-[82%] rounded-full border-[3px] border-amber-400/85 animate-pulse shadow-[0_0_12px_rgba(251,191,36,0.6)]" />
                        ) : (
                          // Move pip target with magnetic aura
                          <div className="w-4 h-4 rounded-full bg-amber-400/90 shadow-[0_0_10px_rgba(251,191,36,0.7)] animate-pulse" />
                        )}
                      </div>
                    )}

                    {/* The Chess Piece */}
                    {piece && (
                      <div
                        draggable
                        onDragStart={(e) => handleDragStart(e, square)}
                        onDragEnd={handleDragEnd}
                        className={`w-full h-full flex items-center justify-center relative z-10 ${
                          isBeingDragged ? 'opacity-30 scale-90' : 'opacity-100'
                        }`}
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

          {/* Right Rank Coordinates */}
          <div className="flex flex-col justify-around pl-1 sm:pl-2 text-center h-[min(calc(100vw-3.2rem),calc(52vh-40px),330px)] sm:h-[440px] md:h-[500px] lg:h-[560px]">
            {displayRanks.map((rank) => (
              <span
                key={`right-${rank}`}
                className={`text-[9px] sm:text-xs font-mono font-bold opacity-75 ${themeConfig.coordColor}`}
              >
                {rank}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom File Coordinates */}
        <div className="grid grid-cols-8 pt-1 px-0.5 text-center">
          {displayFiles.map((file) => (
            <span
              key={`bottom-${file}`}
              className={`text-[9px] sm:text-xs font-mono font-bold tracking-widest uppercase opacity-75 ${themeConfig.coordColor}`}
            >
              {file}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
