import React from 'react';

interface LiquidWaveFillProps {
  percentage: number; // 0 to 100
  color?: 'amber' | 'emerald' | 'orange' | 'rose' | 'teal';
  height?: string;
  showLabel?: boolean;
  labelPrefix?: string;
  className?: string;
}

export const LiquidWaveFill: React.FC<LiquidWaveFillProps> = ({
  percentage,
  height = 'h-2',
  showLabel = false,
  labelPrefix = '',
  className = '',
}) => {
  const clampedPct = Math.min(100, Math.max(0, percentage));

  return (
    <div className={`w-full ${className}`}>
      <div className={`w-full ${height} rounded-full bg-stone-200 overflow-hidden border border-stone-300`}>
        <div
          className="h-full rounded-full bg-stone-900 transition-all duration-500 ease-out"
          style={{ width: `${clampedPct}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between items-center mt-1 text-xs font-mono text-stone-600 font-bold">
          <span>{labelPrefix}</span>
          <span>{clampedPct.toFixed(1)}%</span>
        </div>
      )}
    </div>
  );
};
