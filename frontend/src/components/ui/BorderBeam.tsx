import React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface BorderBeamProps {
  className?: string;
  size?: number;
  duration?: number;
  borderWidth?: number;
  colorFrom?: string;
  colorTo?: string;
  delay?: number;
}

export const BorderBeam: React.FC<BorderBeamProps> = ({
  className = '',
  size = 200,
  duration = 10,
  borderWidth = 1.5,
  colorFrom,
  colorTo = 'transparent',
  delay = 0,
}) => {
  const { isDark } = useTheme();
  const effectiveColorFrom = colorFrom || (isDark ? '#ffffff' : '#18181b');

  return (
    <div
      style={
        {
          '--size': `${size}px`,
          '--duration': `${duration}s`,
          '--border-width': `${borderWidth}px`,
          '--color-from': effectiveColorFrom,
          '--color-to': colorTo,
          '--delay': `-${delay}s`,
        } as React.CSSProperties
      }
      className={`pointer-events-none absolute inset-0 rounded-[inherit] border-[length:var(--border-width)] border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)] ${className}`}
    >
      <div
        className="absolute aspect-square w-[var(--size)] [animation-delay:var(--delay)] [animation-duration:var(--duration)] [animation-iteration-count:infinite] [animation-name:border-beam] [animation-timing-function:linear] [background:radial-gradient(ellipse_at_center,var(--color-from)_0%,var(--color-to)_70%)] [offset-anchor:calc(var(--size)/2)_calc(var(--size)/2)] [offset-path:rect(0_auto_auto_0_round_inherit)]"
      />
    </div>
  );
};
