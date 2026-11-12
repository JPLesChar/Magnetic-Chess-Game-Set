import { BoardTheme } from '../types';

export interface ThemeConfig {
  id: BoardTheme;
  name: string;
  subtitle: string;
  frameBg: string;
  frameBorder: string;
  frameShadow: string;
  lightSquare: string;
  darkSquare: string;
  lightSquareHover: string;
  darkSquareHover: string;
  lightSquareSelected: string;
  darkSquareSelected: string;
  coordColor: string;
  coordLight: string;
  coordDark: string;
  accentRim: string;
  magneticDot: string;
}

export const THEMES: Record<BoardTheme, ThemeConfig> = {
  walnut: {
    id: 'walnut',
    name: 'Walnut & Maple',
    subtitle: 'Classic Handcrafted Timber',
    frameBg: 'from-[#2c1d14] via-[#3d271b] to-[#25170f]',
    frameBorder: '#523424',
    frameShadow: 'shadow-[0_15px_40px_rgba(0,0,0,0.6)]',
    lightSquare: 'bg-[#edd8ba]',
    darkSquare: 'bg-[#7a4c2d]',
    lightSquareHover: 'hover:bg-[#f6e6cd]',
    darkSquareHover: 'hover:bg-[#8e5834]',
    lightSquareSelected: '!bg-[#eed49f] ring-3 ring-[#b8860b] ring-inset',
    darkSquareSelected: '!bg-[#9e633d] ring-3 ring-[#ffd700] ring-inset',
    coordColor: 'text-[#d6a86c]',
    coordLight: 'text-[#7a4c2d]/80',
    coordDark: 'text-[#edd8ba]/80',
    accentRim: 'border-[#4a2e1d]',
    magneticDot: 'bg-[#935a2b]',
  },
  slate: {
    id: 'slate',
    name: 'Slate & Obsidian',
    subtitle: 'Honed Minimalist Dark Stone',
    frameBg: 'from-[#1a1e24] via-[#14171c] to-[#0f1115]',
    frameBorder: '#2d333f',
    frameShadow: 'shadow-[0_15px_40px_rgba(0,0,0,0.7)]',
    lightSquare: 'bg-[#cbd5e1]',
    darkSquare: 'bg-[#334155]',
    lightSquareHover: 'hover:bg-[#e2e8f0]',
    darkSquareHover: 'hover:bg-[#475569]',
    lightSquareSelected: '!bg-[#94a3b8] ring-3 ring-[#38bdf8] ring-inset',
    darkSquareSelected: '!bg-[#475569] ring-3 ring-[#38bdf8] ring-inset',
    coordColor: 'text-[#94a3b8]',
    coordLight: 'text-[#334155]/85',
    coordDark: 'text-[#cbd5e1]/85',
    accentRim: 'border-[#262c37]',
    magneticDot: 'bg-[#64748b]',
  },
  rosewood: {
    id: 'rosewood',
    name: 'Rosewood & Ash',
    subtitle: 'Warm Artisan Matte Polish',
    frameBg: 'from-[#3b171a] via-[#4d1f23] to-[#290f12]',
    frameBorder: '#692a30',
    frameShadow: 'shadow-[0_15px_40px_rgba(0,0,0,0.65)]',
    lightSquare: 'bg-[#f5e6d3]',
    darkSquare: 'bg-[#823238]',
    lightSquareHover: 'hover:bg-[#fcf2e3]',
    darkSquareHover: 'hover:bg-[#973a41]',
    lightSquareSelected: '!bg-[#f1d0b5] ring-3 ring-[#f59e0b] ring-inset',
    darkSquareSelected: '!bg-[#a84149] ring-3 ring-[#f59e0b] ring-inset',
    coordColor: 'text-[#e0a899]',
    coordLight: 'text-[#823238]/85',
    coordDark: 'text-[#f5e6d3]/85',
    accentRim: 'border-[#5a2227]',
    magneticDot: 'bg-[#964047]',
  },
};
