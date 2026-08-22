import React from 'react';

interface WarmGlowBadgeProps {
  children: React.ReactNode;
  variant?: 'amber' | 'terracotta' | 'olive' | 'rose' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
  className?: string;
}

export const WarmGlowBadge: React.FC<WarmGlowBadgeProps> = ({
  children,
  size = 'md',
  pulse = false,
  className = '',
}) => {
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs gap-1.5 font-semibold',
    md: 'px-3 py-1 text-xs gap-2 font-bold',
    lg: 'px-4 py-1.5 text-sm gap-2 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-sm font-sans bg-stone-100 text-stone-900 border border-stone-300 dark:bg-[#1c1c20] dark:text-stone-200 dark:border-stone-700 transition-colors ${sizeStyles[size]} ${className}`}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-stone-900 dark:bg-white" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-stone-900 dark:bg-white" />
        </span>
      )}
      {children}
    </span>
  );
};
