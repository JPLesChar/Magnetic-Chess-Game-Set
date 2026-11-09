import React from 'react';
import { PieceType, PieceColor } from '../types';

interface PieceSvgProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
  isDragging?: boolean;
}

export const PieceSvg: React.FC<PieceSvgProps> = ({ type, color, className = '', isDragging = false }) => {
  const isWhite = color === 'w';

  // Aesthetic colors
  const primaryFill = isWhite ? 'url(#white-piece-grad)' : 'url(#black-piece-grad)';
  const strokeColor = isWhite ? '#785532' : '#141419';
  const innerStroke = isWhite ? 'rgba(255, 255, 255, 0.75)' : 'rgba(255, 255, 255, 0.2)';
  const magnetRimColor = isWhite ? '#d4af37' : '#71717a';

  const renderPaths = () => {
    switch (type) {
      case 'k': // King
        return (
          <g>
            {/* Cross */}
            <path
              d="M22 6h4v4h4v4h-4v4h-4v-4h-4v-4h4z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Crown dome */}
            <path
              d="M13 18c0-2 4-4 11-4s11 2 11 4c0 3-3 8-11 8s-11-5-11-8z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            {/* Upper body */}
            <path
              d="M14 24c3 3 5 8 5 11h10c0-3 2-8 5-11-2-1-6-2-10-2s-8 1-10 2z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            {/* Tiered pedestal & base */}
            <path
              d="M11 37h26v4H11z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            <path
              d="M9 41h30c0 0 1 3-3 4H12c-4-1-3-4-3-4z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
          </g>
        );

      case 'q': // Queen
        return (
          <g>
            {/* Crown points */}
            <circle cx="12" cy="14" r="2" fill={primaryFill} stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="18" cy="11" r="2" fill={primaryFill} stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="24" cy="9.5" r="2.2" fill={primaryFill} stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="30" cy="11" r="2" fill={primaryFill} stroke={strokeColor} strokeWidth="1.2" />
            <circle cx="36" cy="14" r="2" fill={primaryFill} stroke={strokeColor} strokeWidth="1.2" />
            {/* Coronet */}
            <path
              d="M12 16l3 10h18l3-10-6 4-6-6-6 6z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Waist */}
            <path
              d="M15 26c1 4 3 8 4 10h10c1-2 3-6 4-10z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            {/* Base rings */}
            <path
              d="M12 37h24v3H12z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            <path
              d="M9.5 41h29c0 0 1 3-3 4H12.5c-4-1-3-4-3-4z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
          </g>
        );

      case 'r': // Rook
        return (
          <g>
            {/* Crenellations */}
            <path
              d="M13 14h4v4h3v-4h8v4h3v-4h4v7H13z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Tower Body */}
            <path
              d="M15 21l2 15h14l2-15z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            {/* Pedestal */}
            <path
              d="M12 37h24v3H12z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            <path
              d="M10 41h28c0 0 1 3-3 4H13c-4-1-3-4-3-4z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
          </g>
        );

      case 'b': // Bishop
        return (
          <g>
            {/* Finial sphere */}
            <circle cx="24" cy="9.5" r="2" fill={primaryFill} stroke={strokeColor} strokeWidth="1.2" />
            {/* Miter with cutout slit */}
            <path
              d="M24 12c-5.5 0-9 4.5-9 10 0 5 3.5 8 9 9s9-4 9-9c0-5.5-3.5-10-9-10z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            {/* Slit in miter */}
            <path
              d="M21 16l6 6M27 16l-4 4"
              stroke={strokeColor}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Stem */}
            <path
              d="M18 31c0 2 1 4 2 6h8c1-2 2-4 2-6z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            {/* Base */}
            <path
              d="M13 38h22v3H13z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            <path
              d="M11 42h26c0 0 1 3-3 3.5H14c-4-.5-3-3.5-3-3.5z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
          </g>
        );

      case 'n': // Knight
        return (
          <g>
            {/* Minimalist sculpted horse head */}
            <path
              d="M14 42h21c0 0 .5-3-2-4h-2c-1-3-1-7 2-12 1-2 1-5-1-8l-4-4c-2-2-4-2-6-1-3 1-4 4-4 7 0 2-2 3-4 4l-1 2c-1 2 1 4 3 4l3 1c-1 2-2 4-5 6z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Eye / Nostril accent */}
            <circle cx="20" cy="20" r="1.3" fill={strokeColor} />
            <path d="M14 26c1 .5 2 .5 3 0" stroke={strokeColor} strokeWidth="1.2" strokeLinecap="round" />
            {/* Mane groove */}
            <path d="M26 15c2 2 3 5 3 9" stroke={innerStroke} strokeWidth="1.4" strokeLinecap="round" />
            {/* Base */}
            <path
              d="M12 42h24c0 0 1 3-3 3.5H15c-4-.5-3-3.5-3-3.5z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
          </g>
        );

      case 'p': // Pawn
      default:
        return (
          <g>
            {/* Ball finial */}
            <circle cx="24" cy="15" r="4.8" fill={primaryFill} stroke={strokeColor} strokeWidth="1.5" />
            {/* Collar */}
            <path
              d="M18 22h12c0 1.5-2.5 3-6 3s-6-1.5-6-3z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.3"
            />
            {/* Bell body */}
            <path
              d="M20 25c-1 4-3 7-5 12h18c-2-5-4-8-5-12z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            {/* Base rim */}
            <path
              d="M13 38h22v3H13z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
            <path
              d="M11 42h26c0 0 1 3-3 3.5H14c-4-.5-3-3.5-3-3.5z"
              fill={primaryFill}
              stroke={strokeColor}
              strokeWidth="1.5"
            />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none transition-transform duration-150 ${className} ${
        isDragging ? 'scale-115 drop-shadow-[0_12px_18px_rgba(0,0,0,0.55)]' : 'drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]'
      }`}
      style={{ width: '100%', height: '100%' }}
    >
      <svg
        viewBox="0 0 48 48"
        className="w-[85%] h-[85%] max-w-[56px] max-h-[56px]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Subtle woodgrain/cream gradient for White pieces */}
          <linearGradient id="white-piece-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffdf8" />
            <stop offset="45%" stopColor="#f7ecd7" />
            <stop offset="100%" stopColor="#e3cfad" />
          </linearGradient>

          {/* Deep slate/obsidian gradient for Black pieces */}
          <linearGradient id="black-piece-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3f444e" />
            <stop offset="50%" stopColor="#242730" />
            <stop offset="100%" stopColor="#14161c" />
          </linearGradient>

          {/* Magnetic base gleam */}
          <linearGradient id="brass-magnet-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8a7322" />
            <stop offset="50%" stopColor="#f3d76e" />
            <stop offset="100%" stopColor="#967b25" />
          </linearGradient>
        </defs>

        {/* Piece Body */}
        {renderPaths()}

        {/* Tactile Magnetic Base Rim Indicator (Brass for White, Gunmetal/Silver for Black) */}
        <ellipse
          cx="24"
          cy="45"
          rx="12"
          ry="1.8"
          fill={magnetRimColor}
          opacity="0.8"
        />
        <ellipse
          cx="24"
          cy="45"
          rx="10"
          ry="1.2"
          fill={isWhite ? 'url(#brass-magnet-grad)' : '#27272a'}
        />
      </svg>
    </div>
  );
};
