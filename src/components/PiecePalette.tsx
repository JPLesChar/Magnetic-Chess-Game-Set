import React from 'react';
import { PieceType, PieceColor } from '../types';
import { PieceSvg } from './PieceSvg';
import { Trash2 } from 'lucide-react';

interface PiecePaletteProps {
  onSpawnPiece?: (type: PieceType, color: PieceColor) => void;
  selectedSpawnPiece: { type: PieceType; color: PieceColor } | null;
  onSelectSpawnPiece: (piece: { type: PieceType; color: PieceColor } | null) => void;
  isDragOverTray?: boolean;
}

const PIECE_TYPES: PieceType[] = ['k', 'q', 'r', 'b', 'n', 'p'];

export const PiecePalette: React.FC<PiecePaletteProps> = ({
  selectedSpawnPiece,
  onSelectSpawnPiece,
  isDragOverTray = false,
}) => {
  const handleDragStart = (e: React.DragEvent, type: PieceType, color: PieceColor) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ type, color, source: 'palette' }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="bg-[#1c2029]/95 backdrop-blur-md rounded-2xl border border-white/10 p-2 sm:p-3.5 shadow-xl flex flex-col gap-2 sm:gap-2.5 text-white w-full">
      {/* White Pieces Row */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-amber-200/80 px-1">
          <span>White Pieces</span>
          {selectedSpawnPiece?.color === 'w' && (
            <span className="text-[9px] text-amber-300 font-normal">Tap board to place</span>
          )}
        </div>
        <div className="grid grid-cols-6 gap-1 bg-black/25 p-1 sm:p-1.5 rounded-xl border border-white/5">
          {PIECE_TYPES.map((type) => {
            const isSelected = selectedSpawnPiece?.type === type && selectedSpawnPiece?.color === 'w';
            return (
              <button
                key={`w-${type}`}
                type="button"
                draggable
                onDragStart={(e) => handleDragStart(e, type, 'w')}
                onClick={() => {
                  if (isSelected) {
                    onSelectSpawnPiece(null);
                  } else {
                    onSelectSpawnPiece({ type, color: 'w' });
                  }
                }}
                className={`relative aspect-square rounded-lg flex items-center justify-center transition-all cursor-grab active:cursor-grabbing hover:bg-white/10 p-0.5 sm:p-1 ${
                  isSelected
                    ? 'bg-amber-500/25 ring-2 ring-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)] scale-105'
                    : 'bg-white/5 hover:scale-105'
                }`}
                title={`Spawn White ${type.toUpperCase()}`}
              >
                <PieceSvg type={type} color="w" />
                {isSelected && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-amber-400 rounded-full border border-black" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Black Pieces Row */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-300 px-1">
          <span>Black Pieces</span>
          {selectedSpawnPiece?.color === 'b' && (
            <span className="text-[9px] text-sky-300 font-normal">Tap board to place</span>
          )}
        </div>
        <div className="grid grid-cols-6 gap-1 bg-black/25 p-1 sm:p-1.5 rounded-xl border border-white/5">
          {PIECE_TYPES.map((type) => {
            const isSelected = selectedSpawnPiece?.type === type && selectedSpawnPiece?.color === 'b';
            return (
              <button
                key={`b-${type}`}
                type="button"
                draggable
                onDragStart={(e) => handleDragStart(e, type, 'b')}
                onClick={() => {
                  if (isSelected) {
                    onSelectSpawnPiece(null);
                  } else {
                    onSelectSpawnPiece({ type, color: 'b' });
                  }
                }}
                className={`relative aspect-square rounded-lg flex items-center justify-center transition-all cursor-grab active:cursor-grabbing hover:bg-white/10 p-0.5 sm:p-1 ${
                  isSelected
                    ? 'bg-sky-500/25 ring-2 ring-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.5)] scale-105'
                    : 'bg-white/5 hover:scale-105'
                }`}
                title={`Spawn Black ${type.toUpperCase()}`}
              >
                <PieceSvg type={type} color="b" />
                {isSelected && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-sky-400 rounded-full border border-black" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Off-board Graveyard / Drop Zone */}
      <div
        id="graveyard-drop-zone"
        className={`border border-dashed rounded-xl py-1.5 px-2 text-center transition-all flex items-center justify-center gap-1.5 ${
          isDragOverTray
            ? 'border-red-400 bg-red-500/20 text-red-200 scale-[1.01]'
            : 'border-white/15 bg-black/20 text-zinc-400 hover:border-white/30'
        }`}
      >
        <Trash2 className="w-3.5 h-3.5" />
        <span className="text-[11px] font-medium">Drop piece here to remove</span>
      </div>
    </div>
  );
};
