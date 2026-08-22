import React from 'react';
import { LiquidWarpCanvas } from './LiquidWarpCanvas';
import { useTheme } from '../../context/ThemeContext';

export const WarmBackground: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { isDark } = useTheme();

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? 'bg-[#09090b] text-[#f4f4f5]' : 'bg-[#f7f7f8] text-[#09090b]'
      } overflow-x-hidden relative`}
    >
      {/* Interactive LineWaves Vector Canvas adapted for Dark/Light Mode */}
      <LiquidWarpCanvas
        color1={isDark ? '#ffffff' : '#18181b'}
        color2={isDark ? '#a1a1aa' : '#52525b'}
        color3={isDark ? '#52525b' : '#71717a'}
        brightness={isDark ? 0.28 : 0.16}
      />

      {/* Main Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
