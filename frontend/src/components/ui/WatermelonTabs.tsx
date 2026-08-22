import React, { useRef, useState, useEffect } from 'react';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export type TabVariant = 'fluid' | 'underline' | 'segmented' | 'glow';

interface WatermelonTabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: TabVariant;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const WatermelonTabs: React.FC<WatermelonTabsProps> = ({
  tabs,
  activeTab,
  onChange,
  variant = 'fluid',
  className = '',
  size = 'md',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  useEffect(() => {
    if (!containerRef.current) return;
    const activeButton = containerRef.current.querySelector<HTMLButtonElement>(
      `[data-tab-id="${activeTab}"]`
    );

    if (activeButton) {
      setIndicatorStyle({
        left: activeButton.offsetLeft,
        width: activeButton.offsetWidth,
      });
    }
  }, [activeTab, tabs]);

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs sm:text-sm gap-2 font-bold',
    md: 'px-4 py-2 text-sm sm:text-base gap-2 font-bold',
    lg: 'px-6 py-2.5 text-base sm:text-lg gap-3 font-bold',
  };

  // VARIANT 1: FLUID PILL SLIDING TABS (Square Architecture)
  if (variant === 'fluid') {
    return (
      <div
        ref={containerRef}
        className={`relative inline-flex items-center bg-stone-100 dark:bg-[#18181b] p-1 rounded-sm border border-stone-200 dark:border-stone-700 select-none ${className}`}
      >
        {/* Animated Sliding Background Square Indicator */}
        <div
          className="absolute top-1 bottom-1 rounded-sm bg-stone-900 dark:bg-white transition-all duration-120 pointer-events-none shadow-xs will-change-transform"
          style={{
            left: `${indicatorStyle.left}px`,
            width: `${indicatorStyle.width}px`,
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />

        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              data-tab-id={tab.id}
              onClick={() => onChange(tab.id)}
              className={`relative z-10 flex items-center justify-center rounded-sm font-bold transition-all duration-75 active:scale-95 cursor-pointer select-none ${
                sizeClasses[size]
              } ${
                isActive
                  ? 'text-white dark:text-stone-950'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              {tab.icon && <span className="shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`text-xs px-1.5 py-0.2 rounded-sm font-mono ${
                    isActive
                      ? 'bg-white/20 dark:bg-black/20 text-white dark:text-stone-950'
                      : 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // VARIANT 2: UNDERLINE CONTINUOUS SLIDING TABS
  if (variant === 'underline') {
    return (
      <div
        ref={containerRef}
        className={`relative inline-flex items-center gap-6 border-b border-stone-200 dark:border-stone-800 select-none ${className}`}
      >
        {/* Sliding Underline Indicator */}
        <div
          className="absolute bottom-0 h-0.5 bg-stone-900 dark:bg-white transition-all duration-120 pointer-events-none will-change-transform"
          style={{
            left: `${indicatorStyle.left}px`,
            width: `${indicatorStyle.width}px`,
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />

        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              data-tab-id={tab.id}
              onClick={() => onChange(tab.id)}
              className={`relative pb-2.5 pt-1.5 flex items-center justify-center font-bold transition-all duration-75 active:scale-95 cursor-pointer select-none ${
                sizeClasses[size]
              } ${
                isActive
                  ? 'text-stone-950 dark:text-white'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              {tab.icon && <span className="shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // VARIANT 3: GLOW BORDER BOX TABS
  if (variant === 'glow') {
    return (
      <div
        ref={containerRef}
        className={`relative inline-flex items-center gap-1.5 p-1 rounded-sm bg-stone-50 dark:bg-[#121215] border border-stone-200 dark:border-stone-800 select-none ${className}`}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              data-tab-id={tab.id}
              onClick={() => onChange(tab.id)}
              className={`relative flex items-center justify-center rounded-sm font-bold transition-all duration-200 cursor-pointer ${
                sizeClasses[size]
              } ${
                isActive
                  ? 'bg-white dark:bg-[#1c1c20] text-stone-950 dark:text-white border border-stone-300 dark:border-stone-600 shadow-xs'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800/60'
              }`}
            >
              {tab.icon && <span className="shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // VARIANT 4: SEGMENTED TACTILE TABS
  return (
    <div
      ref={containerRef}
      className={`inline-flex items-center gap-1 bg-stone-100 dark:bg-[#18181b] p-1 rounded-sm border border-stone-200 dark:border-stone-700 select-none ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            data-tab-id={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex items-center justify-center rounded-sm font-bold transition-all duration-150 cursor-pointer ${
              sizeClasses[size]
            } ${
              isActive
                ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-2xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-stone-800'
            }`}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
