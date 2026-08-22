import React, { useState, useEffect } from 'react';

export interface TooltipNavbarItem {
  id?: string;
  icon: React.ReactNode;
  label: string;
  labelHasKeyword?: string[];
  hasBadge?: boolean;
  badgeContent?: React.ReactNode;
  action?: () => void;
  isActive?: boolean;
}

interface TooltipNavbarProps {
  items: TooltipNavbarItem[];
  className?: string;
  position?: 'bottom' | 'top';
}

export const TooltipNavbar: React.FC<TooltipNavbarProps> = ({
  items,
  className = '',
  position = 'bottom',
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Global Keyboard Shortcuts for highlighted keywords
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const pressedKey = e.key.toUpperCase();
      const matchedItem = items.find((item) =>
        item.labelHasKeyword?.some((kw) => kw.toUpperCase() === pressedKey)
      );

      if (matchedItem && matchedItem.action) {
        matchedItem.action();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items]);

  const renderLabelWithKeywords = (label: string, keywords?: string[]) => {
    if (!keywords || keywords.length === 0) return label;

    const keywordSet = new Set(keywords.map((k) => k.toUpperCase()));
    const chars = label.split('');

    return (
      <span className="flex items-center gap-0.5 font-bold">
        {chars.map((ch, idx) => {
          const isKw = keywordSet.has(ch.toUpperCase());
          return isKw ? (
            <span key={idx} className="underline font-black text-white dark:text-stone-950">
              {ch}
            </span>
          ) : (
            <span key={idx}>{ch}</span>
          );
        })}
      </span>
    );
  };

  return (
    <nav
      className={`relative inline-flex items-center gap-2 px-3 py-2 rounded-full liquid-glass shadow-2xl select-none transition-all duration-300 ${className}`}
      role="toolbar"
      aria-label="Quick Action Navigation"
    >
      {/* Specular Optic Top Reflection */}
      <div className="absolute top-0 inset-x-8 h-px bg-gradient-to-r from-transparent via-white/95 dark:via-white/50 to-transparent pointer-events-none" />

      {items.map((item, index) => {
        const isHovered = hoveredIndex === index;
        const isActive = item.isActive;

        return (
          <div
            key={item.id || index}
            className="relative flex flex-col items-center"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {/* Liquid Glass Tooltip Popover */}
            {isHovered && (
              <div
                className={`absolute z-50 px-3.5 py-1.5 rounded-full bg-stone-900/95 dark:bg-white/95 text-white dark:text-stone-950 text-xs sm:text-sm font-mono font-medium shadow-xl pointer-events-none whitespace-nowrap backdrop-blur-md animate-in fade-in zoom-in-95 duration-75 border border-white/20 dark:border-black/20 ${
                  position === 'bottom'
                    ? 'bottom-full mb-3'
                    : 'top-full mt-3'
                }`}
              >
                <div className="flex items-center gap-2">
                  {renderLabelWithKeywords(item.label, item.labelHasKeyword)}
                  {item.labelHasKeyword && item.labelHasKeyword.length > 0 && (
                    <kbd className="ml-1 px-1.5 py-0.2 rounded-full bg-white/20 dark:bg-black/20 text-xs font-bold text-white dark:text-stone-950">
                      {item.labelHasKeyword[0].toUpperCase()}
                    </kbd>
                  )}
                </div>
                {/* Arrow Caret */}
                <div
                  className={`absolute left-1/2 -translate-x-1/2 w-2 h-2 bg-stone-900/95 dark:bg-white/95 rotate-45 ${
                    position === 'bottom' ? 'top-full -mt-1' : 'bottom-full -mb-1'
                  }`}
                />
              </div>
            )}

            {/* Action Icon Button with Tactile Liquid Glass Physics */}
            <button
              onClick={item.action}
              className={`relative p-3 rounded-full flex items-center justify-center transition-all duration-75 cursor-pointer will-change-transform ${
                isActive
                  ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-md scale-110'
                  : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 hover:scale-110 active:scale-90 active:brightness-125'
              }`}
              aria-label={item.label}
            >
              <div className="w-5 h-5 flex items-center justify-center">
                {item.icon}
              </div>

              {/* Notification Dot Badge */}
              {item.hasBadge && (
                <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-stone-900 dark:bg-white" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-stone-900 dark:bg-white" />
                </span>
              )}
            </button>
          </div>
        );
      })}
    </nav>
  );
};
