import React from 'react';
import { GameMode, BoardTheme } from '../types';
import { THEMES } from '../utils/themeConfig';
import {
  RotateCcw,
  RefreshCw,
  Trash2,
  Volume2,
  VolumeX,
  Palette,
  Eye,
  SlidersHorizontal,
  ArrowUpDown,
  Undo2,
  Bot,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface ControlsHeaderProps {
  gameMode: GameMode;
  vsBot: boolean;
  onModeChange: (mode: GameMode) => void;
  onStartBotGame: () => void;
  mirrorTopPieces: boolean;
  onToggleMirror: () => void;
  onClearBoard: () => void;
  onResetBoard: () => void;
  onRevertBoard: () => void; // Turns the chess set upside down display
  onTakeMoveBack?: () => void; // Takes last move back in Play mode
  canTakeMoveBack?: boolean;
  isFlipped: boolean;
  theme: BoardTheme;
  onThemeChange: (theme: BoardTheme) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const ControlsHeader: React.FC<ControlsHeaderProps> = ({
  gameMode,
  vsBot,
  onModeChange,
  onStartBotGame,
  mirrorTopPieces,
  onToggleMirror,
  onClearBoard,
  onResetBoard,
  onRevertBoard,
  onTakeMoveBack,
  canTakeMoveBack = false,
  isFlipped,
  theme,
  onThemeChange,
  soundEnabled,
  onToggleSound,
}) => {
  return (
    <header className="w-full max-w-6xl mx-auto flex flex-col gap-1.5 sm:gap-3">
      {/* Unified Compact Navigation Bar */}
      <div className="bg-[#181c24]/95 backdrop-blur-md px-2.5 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl border border-white/10 shadow-lg flex flex-col gap-1.5 sm:gap-2.5">
        {/* Top Tier: Brand, Mode Switcher, Quick Settings */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-700 p-0.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full bg-[#1b1714] rounded-[6px] flex items-center justify-center">
                <span className="text-amber-400 font-bold text-sm sm:text-base font-serif leading-none">♔</span>
              </div>
            </div>
            <div>
              <h1 className="text-xs sm:text-base font-bold tracking-tight text-white font-serif flex items-center gap-1 sm:gap-2">
                <span className="hidden sm:inline">Magnetic Chess</span>
                <span className="sm:hidden">Chess</span>
                <span className="text-[9px] uppercase font-sans tracking-wider px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 hidden md:inline-block">
                  Tactile
                </span>
              </h1>
            </div>
          </div>

          {/* Mode Toggle Slider (Compact) */}
          <div className="flex items-center bg-black/40 p-0.5 rounded-lg sm:rounded-xl border border-white/10 shadow-inner">
            <button
              type="button"
              onClick={() => onModeChange('sandbox')}
              className={`px-1.5 sm:px-3 py-1 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-semibold transition-all flex items-center gap-1 ${
                gameMode === 'sandbox'
                  ? 'bg-amber-500 text-zinc-950 shadow-sm font-bold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>Sandbox</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange('regular')}
              className={`px-1.5 sm:px-3 py-1 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-semibold transition-all flex items-center gap-1 ${
                gameMode === 'regular' && !vsBot
                  ? 'bg-amber-500 text-zinc-950 shadow-sm font-bold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Play</span>
            </button>
            <button
              type="button"
              onClick={onStartBotGame}
              className={`px-1.5 sm:px-3 py-1 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-semibold transition-all flex items-center gap-1 ${
                gameMode === 'regular' && vsBot
                  ? 'bg-emerald-400 text-zinc-950 shadow-sm font-bold'
                  : 'text-zinc-400 hover:text-white'
              }`}
              title="Play vs. Easy Bot (random Black or White)"
            >
              <Bot className="w-3 h-3" />
              <span>
                <span className="hidden sm:inline">vs </span>Bot
              </span>
            </button>
          </div>

          {/* Theme & Sound Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Theme dropdown */}
            <div className="flex items-center bg-white/5 border border-white/10 rounded-lg px-1.5 py-0.5 sm:px-2 sm:py-1 text-xs">
              <Palette className="w-3 h-3 text-zinc-400 sm:mr-1" />
              <select
                value={theme}
                onChange={(e) => onThemeChange(e.target.value as BoardTheme)}
                className="bg-transparent text-zinc-200 text-[10px] sm:text-xs font-medium focus:outline-none cursor-pointer max-w-[70px] sm:max-w-none truncate"
              >
                {Object.values(THEMES).map((t) => (
                  <option key={t.id} value={t.id} className="bg-[#1f242e] text-white">
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            {/* In-App PWA Install Prompt */}
            <PWAInstallButton />

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={onToggleSound}
              className={`p-1 sm:p-1.5 rounded-lg border text-xs transition flex items-center justify-center ${
                soundEnabled
                  ? 'bg-white/5 border-white/10 text-amber-300 hover:bg-white/10'
                  : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}
              title={soundEnabled ? 'Mute Sound FX' : 'Enable Sound FX'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Second Tier: Quick Action Control Buttons */}
        <div className="flex items-center justify-between gap-1 pt-1 border-t border-white/5 flex-wrap">
          <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
            {/* Mirror Pieces Display toggle */}
            <button
              type="button"
              onClick={onToggleMirror}
              className={`px-2 sm:px-3 py-1 rounded-lg border text-[10px] sm:text-xs font-semibold transition-all flex items-center gap-1 active:scale-95 ${
                mirrorTopPieces
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                  : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
              }`}
              title="Mirror/rotate top player's pieces 180 degrees"
            >
              <Eye className="w-3 h-3" />
              <span>Mirror Pieces</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  mirrorTopPieces ? 'bg-amber-400 ring-1 ring-amber-400/50' : 'bg-zinc-600'
                }`}
              />
            </button>

            {/* Revert Board: Turns the chess set upside down display */}
            <button
              type="button"
              onClick={onRevertBoard}
              className={`px-2 sm:px-3 py-1 rounded-lg border text-[10px] sm:text-xs font-semibold transition-all flex items-center gap-1 active:scale-95 ${
                isFlipped
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-white/5 border-white/10 text-zinc-200 hover:bg-white/10'
              }`}
              title="Turn the chess set upside down display (rotate perspective 180°)"
            >
              <ArrowUpDown className="w-3 h-3 text-sky-300" />
              <span>Revert Board</span>
            </button>

            {/* In Play mode: Take Move Back function */}
            {gameMode === 'regular' && onTakeMoveBack && (
              <button
                type="button"
                onClick={onTakeMoveBack}
                disabled={!canTakeMoveBack}
                className={`px-2 sm:px-3 py-1 rounded-lg border text-[10px] sm:text-xs font-semibold transition-all flex items-center gap-1 active:scale-95 ${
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

          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Reset Board */}
            <button
              type="button"
              onClick={onResetBoard}
              className="px-2 sm:px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] sm:text-xs font-semibold text-zinc-200 transition-all flex items-center gap-1 active:scale-95"
              title="Restore standard starting setup"
            >
              <RefreshCw className="w-3 h-3 text-emerald-400" />
              <span>Reset</span>
            </button>

            {/* Clear Board: Only in Manual Sandbox mode */}
            {gameMode === 'sandbox' && (
              <button
                type="button"
                onClick={onClearBoard}
                className="px-2 sm:px-3 py-1 rounded-lg bg-white/5 hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 text-[10px] sm:text-xs font-semibold text-zinc-300 hover:text-red-300 transition-all flex items-center gap-1 active:scale-95"
                title="Remove all pieces from board"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
