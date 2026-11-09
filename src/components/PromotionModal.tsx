import React from 'react';
import { PieceType, PieceColor } from '../types';
import { PieceSvg } from './PieceSvg';

interface PromotionModalProps {
  color: PieceColor;
  onSelect: (pieceType: PieceType) => void;
  onCancel: () => void;
}

const PROMOTION_CHOICES: { type: PieceType; label: string }[] = [
  { type: 'q', label: 'Queen' },
  { type: 'n', label: 'Knight' },
  { type: 'r', label: 'Rook' },
  { type: 'b', label: 'Bishop' },
];

export const PromotionModal: React.FC<PromotionModalProps> = ({ color, onSelect, onCancel }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[#1e232d] border border-white/15 rounded-2xl p-6 shadow-2xl max-w-sm w-full text-center space-y-4">
        <h3 className="text-lg font-bold text-white tracking-wide">
          Promote Your Pawn
        </h3>
        <p className="text-xs text-zinc-400">
          Select a piece to replace your pawn:
        </p>

        <div className="grid grid-cols-4 gap-3 py-2">
          {PROMOTION_CHOICES.map(({ type, label }) => (
            <button
              key={type}
              type="button"
              onClick={() => onSelect(type)}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/5 hover:bg-amber-500/20 hover:border-amber-400 border border-white/10 transition group scale-100 hover:scale-105 active:scale-95"
            >
              <div className="w-12 h-12 flex items-center justify-center">
                <PieceSvg type={type} color={color} />
              </div>
              <span className="text-[11px] font-semibold text-zinc-300 group-hover:text-amber-200">
                {label}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition underline underline-offset-4"
        >
          Cancel Move
        </button>
      </div>
    </div>
  );
};
