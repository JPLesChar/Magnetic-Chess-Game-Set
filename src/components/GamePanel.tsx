import React, { useRef, useEffect, useState } from 'react';
import { PieceType, PieceColor, MoveRecord } from '../types';
import { PieceSvg } from './PieceSvg';
import { Trophy, AlertCircle, Copy, Check, RotateCcw, ChevronDown, ChevronUp, History, Undo2, Bot } from 'lucide-react';

interface GamePanelProps {
  turn: PieceColor;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  isStalemate: boolean;
  moveHistory: MoveRecord[];
  capturedWhite: PieceType[]; // white pieces captured by black
  capturedBlack: PieceType[]; // black pieces captured by white
  fen: string;
  onReset: () => void;
  onTakeMoveBack?: () => void;
  canTakeMoveBack?: boolean;
  vsBot?: boolean;
  humanColor?: PieceColor;
  isBotThinking?: boolean;
}

const PIECE_VALUES: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

export const GamePanel: React.FC<GamePanelProps> = ({
  turn,
  isCheck,
  isCheckmate,
  isDraw,
  isStalemate,
  moveHistory,
  capturedWhite,
  capturedBlack,
  fen,
  onReset,
  onTakeMoveBack,
  canTakeMoveBack = false,
  vsBot = false,
  humanColor = 'w',
  isBotThinking = false,
}) => {
  const historyEndRef = useRef<HTMLDivElement>(null);
  const [copiedFen, setCopiedFen] = useState(false);
  const [showFullHistoryMobile, setShowFullHistoryMobile] = useState(false);

  useEffect(() => {
    historyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [moveHistory]);

  // Calculate material advantages
  const whiteScore = capturedBlack.reduce((acc, p) => acc + (PIECE_VALUES[p] || 0), 0);
  const blackScore = capturedWhite.reduce((acc, p) => acc + (PIECE_VALUES[p] || 0), 0);
  const whiteAdvantage = whiteScore - blackScore;

  const handleCopyFen = () => {
    navigator.clipboard.writeText(fen);
    setCopiedFen(true);
    setTimeout(() => setCopiedFen(false), 2000);
  };

  // Group moves into pairs (White, Black)
  const movePairs: Array<{ number: number; white: string; black?: string }> = [];
  for (let i = 0; i < moveHistory.length; i += 2) {
    movePairs.push({
      number: Math.floor(i / 2) + 1,
      white: moveHistory[i].san,
      black: moveHistory[i + 1]?.san,
    });
  }

  const latestMove = moveHistory.length > 0 ? moveHistory[moveHistory.length - 1] : null;
  const isGameOver = isCheckmate || isDraw || isStalemate;
  const turnLabel = vsBot
    ? isGameOver
      ? isCheckmate
        ? turn === humanColor
          ? 'Bot Wins'
          : 'You Win!'
        : 'Game Drawn'
      : turn === humanColor
        ? `Your Turn (${humanColor === 'w' ? 'White' : 'Black'})`
        : isBotThinking
          ? 'Bot Thinking...'
          : `Bot's Turn (${turn === 'w' ? 'White' : 'Black'})`
    : turn === 'w'
      ? "White's Turn"
      : "Black's Turn";

  return (
    <div className="bg-[#1c2029]/95 backdrop-blur-md rounded-xl sm:rounded-2xl border border-white/10 p-2.5 sm:p-4 shadow-xl flex flex-col gap-2 sm:gap-3 text-white w-full">
      {/* Turn & Status Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-3 h-3 rounded-full shrink-0 ring-2 ring-white/20 transition-all ${
              turn === 'w'
                ? 'bg-amber-100 shadow-[0_0_8px_rgba(255,255,255,0.8)]'
                : 'bg-zinc-800 shadow-[0_0_8px_rgba(0,0,0,0.9)] ring-zinc-500'
            }`}
          />
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            <span className="text-[11px] sm:text-xs font-bold text-zinc-100 truncate">
              {turnLabel}
            </span>
            {latestMove && (
              <span className="text-[10px] text-zinc-400 font-mono bg-white/5 px-1.5 py-0.2 rounded border border-white/5">
                Last: {latestMove.san}
              </span>
            )}
          </div>
        </div>

        {/* State Tag */}
        {isCheckmate ? (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30 text-[10px] sm:text-xs font-bold shrink-0">
            <Trophy className="w-3 h-3" />
            Checkmate!
          </div>
        ) : isCheck ? (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] sm:text-xs font-bold shrink-0">
            <AlertCircle className="w-3 h-3" />
            Check!
          </div>
        ) : isDraw || isStalemate ? (
          <div className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded bg-zinc-500/20 text-zinc-300 border border-zinc-500/30 shrink-0">
            Draw
          </div>
        ) : vsBot ? (
          <div className="flex items-center gap-1 text-[10px] text-emerald-300 font-semibold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 shrink-0">
            <Bot className="w-3 h-3" />
            <span>Easy Bot</span>
          </div>
        ) : (
          <div className="text-[10px] text-emerald-400 font-medium px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 shrink-0">
            Active
          </div>
        )}
      </div>

      {/* Bot Matchup Summary */}
      {vsBot && (
        <div className="flex items-center justify-between text-[10px] sm:text-xs bg-emerald-500/5 border border-emerald-500/15 rounded-lg px-2.5 py-1 text-zinc-300">
          <span className="flex items-center gap-1.5 font-medium">
            <span
              className={`w-2.5 h-2.5 rounded-sm border border-white/30 ${
                humanColor === 'w' ? 'bg-amber-100' : 'bg-zinc-900'
              }`}
            />
            You: <strong className="text-white">{humanColor === 'w' ? 'White' : 'Black'}</strong>
          </span>
          <span className="text-zinc-500">vs</span>
          <span className="flex items-center gap-1.5 font-medium">
            <span
              className={`w-2.5 h-2.5 rounded-sm border border-white/30 ${
                humanColor === 'w' ? 'bg-zinc-900' : 'bg-amber-100'
              }`}
            />
            Bot (Easy): <strong className="text-emerald-300">{humanColor === 'w' ? 'Black' : 'White'}</strong>
          </span>
        </div>
      )}

      {/* Captured Pieces Line (Compact on Mobile) */}
      <div className="flex items-center justify-between gap-2 text-xs bg-black/25 px-2 py-1.5 rounded-lg border border-white/5">
        <div className="flex items-center gap-1.5 overflow-hidden">
          <span className="text-[10px] text-zinc-400 shrink-0">W+:</span>
          <div className="flex items-center gap-0.5 max-w-[120px] overflow-x-auto">
            {capturedBlack.length === 0 ? (
              <span className="text-[9px] text-zinc-600 italic">-</span>
            ) : (
              capturedBlack.map((type, idx) => (
                <div key={`cap-b-${idx}`} className="w-4 h-4 shrink-0">
                  <PieceSvg type={type} color="b" />
                </div>
              ))
            )}
          </div>
          {whiteAdvantage > 0 && (
            <span className="text-[10px] text-amber-400 font-bold font-mono shrink-0">+{whiteAdvantage}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-hidden">
          <span className="text-[10px] text-zinc-400 shrink-0">B+:</span>
          <div className="flex items-center gap-0.5 max-w-[120px] overflow-x-auto">
            {capturedWhite.length === 0 ? (
              <span className="text-[9px] text-zinc-600 italic">-</span>
            ) : (
              capturedWhite.map((type, idx) => (
                <div key={`cap-w-${idx}`} className="w-4 h-4 shrink-0">
                  <PieceSvg type={type} color="w" />
                </div>
              ))
            )}
          </div>
          {whiteAdvantage < 0 && (
            <span className="text-[10px] text-sky-400 font-bold font-mono shrink-0">+{Math.abs(whiteAdvantage)}</span>
          )}
        </div>
      </div>

      {/* Desktop History Log */}
      <div className="hidden lg:flex flex-col space-y-1 flex-1 min-h-[90px] max-h-[160px]">
        <div className="flex items-center justify-between text-xs text-zinc-400 font-medium px-1">
          <span className="font-semibold uppercase tracking-wider text-[10px]">Move History</span>
          <span className="text-[10px] font-mono">{moveHistory.length} ply</span>
        </div>

        <div className="flex-1 overflow-y-auto bg-black/30 rounded-lg border border-white/5 p-1.5 font-mono text-[11px] divide-y divide-white/5 space-y-0.5">
          {movePairs.length === 0 ? (
            <div className="h-full flex items-center justify-center text-zinc-600 italic py-3 text-[11px]">
              Moves will appear here as you play...
            </div>
          ) : (
            movePairs.map((pair) => (
              <div key={pair.number} className="grid grid-cols-12 py-0.5 items-center px-1">
                <span className="col-span-2 text-zinc-500 text-[10px] font-bold">
                  {pair.number}.
                </span>
                <span className="col-span-5 text-amber-100 font-semibold px-1 rounded hover:bg-white/5">
                  {pair.white}
                </span>
                <span className="col-span-5 text-zinc-300 px-1 rounded hover:bg-white/5">
                  {pair.black || ''}
                </span>
              </div>
            ))
          )}
          <div ref={historyEndRef} />
        </div>
      </div>

      {/* Mobile Collapsible History Drawer */}
      <div className="block lg:hidden">
        <button
          type="button"
          onClick={() => setShowFullHistoryMobile((prev) => !prev)}
          className="w-full flex items-center justify-between py-1 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-medium text-zinc-400 border border-white/5"
        >
          <span className="flex items-center gap-1">
            <History className="w-3 h-3 text-amber-400" />
            <span>Move History ({moveHistory.length} ply)</span>
          </span>
          {showFullHistoryMobile ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showFullHistoryMobile && (
          <div className="mt-1 max-h-[110px] overflow-y-auto bg-black/40 rounded-lg border border-white/10 p-1.5 font-mono text-[10px] space-y-0.5 animate-in fade-in duration-150">
            {movePairs.length === 0 ? (
              <div className="text-zinc-600 italic py-1 text-center">No moves yet</div>
            ) : (
              movePairs.map((pair) => (
                <div key={pair.number} className="grid grid-cols-12 py-0.5 items-center px-1">
                  <span className="col-span-2 text-zinc-500 font-bold">{pair.number}.</span>
                  <span className="col-span-5 text-amber-100">{pair.white}</span>
                  <span className="col-span-5 text-zinc-300">{pair.black || ''}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Bottom Bar: FEN Export, Take Move Back & Reset */}
      <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10 text-[11px] flex-wrap">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyFen}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] sm:text-xs font-medium text-zinc-300 transition border border-white/10 active:scale-95"
            title="Copy current position in FEN notation"
          >
            {copiedFen ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copiedFen ? 'Copied!' : 'Copy FEN'}</span>
          </button>

          {onTakeMoveBack && (
            <button
              type="button"
              onClick={onTakeMoveBack}
              disabled={!canTakeMoveBack}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] sm:text-xs font-medium transition border active:scale-95 ${
                canTakeMoveBack
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-200 hover:bg-amber-500/30'
                  : 'opacity-40 border-white/5 text-zinc-500 cursor-not-allowed'
              }`}
              title="Take back the last move"
            >
              <Undo2 className="w-3 h-3 text-amber-300" />
              <span>Take Back</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] sm:text-xs font-medium text-zinc-300 transition border border-white/10 active:scale-95"
          title="Reset chess game"
        >
          <RotateCcw className="w-3 h-3" />
          <span>New Game</span>
        </button>
      </div>
    </div>
  );
};
