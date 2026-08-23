import React, { useState, useEffect } from 'react';
import type { ViewMode, SimulationState } from '../types';
import { 
  Activity, 
  Search, 
  LayoutDashboard, 
  User, 
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { CommandPalette } from './ui/CommandPalette';
import { WatermelonTabs } from './ui/WatermelonTabs';

interface NavbarProps {
  state: SimulationState | null;
  currentMode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  onSelectNode?: (nodeId: string) => void;
  onOpenTutorial?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  state, 
  currentMode, 
  onModeChange,
  onSelectNode,
  onOpenTutorial,
}) => {
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  // Listen for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!state) return null;

  return (
    <>
      <header className="sticky top-0 z-30 w-full pt-4 pb-2 px-6 sm:px-12 lg:px-20 xl:px-32 2xl:px-44">
        <div className="relative max-w-[1440px] mx-auto flex items-center justify-between gap-4 px-6 py-2.5 rounded-full liquid-glass transition-all duration-300">
          
          {/* Specular Top Optic Reflection Highlight */}
          <div className="absolute top-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-white/90 dark:via-white/50 to-transparent pointer-events-none" />
          
          {/* Left: Brand & Typography */}
          <div className="flex items-center gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="text-xl font-black text-stone-950 dark:text-white tracking-tight">AetherGrid</span>
              <span className="text-xs text-stone-500 dark:text-stone-400 font-bold tracking-wider uppercase hidden sm:inline">
                PM Surya Ghar
              </span>
            </div>
          </div>

          {/* Center: Command Palette Search Bar + Liquid Glass Mode Switcher */}
          <div className="flex items-center gap-3">
            {/* Spotlight Command Search Trigger */}
            <button
              onClick={() => setIsCommandOpen(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass-pill text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white text-xs font-medium transition-all cursor-pointer shadow-xs"
            >
              <Search className="w-3.5 h-3.5 text-stone-400" />
              <span className="hidden md:inline">Search commands...</span>
              <span className="md:hidden">Search...</span>
              <kbd className="px-1.5 py-0.2 rounded-full bg-white/80 dark:bg-white/10 text-[10px] font-mono font-bold text-stone-800 dark:text-stone-200">
                ⌘K
              </kbd>
            </button>

            {/* Fluid Watermelon UI Animated Mode Switcher */}
            <WatermelonTabs
              tabs={[
                { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
                { id: 'prosumer', label: 'Prosumer', icon: <User className="w-3.5 h-3.5" /> },
                { id: 'operator', label: 'DISCOM', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
                { id: 'purpose', label: 'Why AetherGrid?', icon: <Sparkles className="w-3.5 h-3.5" /> },
              ]}
              activeTab={currentMode}
              onChange={(id) => onModeChange(id as ViewMode)}
              variant="fluid"
              size="sm"
              className="rounded-full"
            />
          </div>

          {/* Right: Clock, Tutorial & Theme Toggle */}
          <div className="flex items-center gap-2.5">
            {/* Explicit Simulated Time Badge */}
            <div 
              className="flex items-center gap-2.5 liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-mono"
              title="Virtual simulation model clock (drives diurnal solar & demand curves)"
            >
              <Activity className="w-3.5 h-3.5 text-stone-700 dark:text-stone-300 shrink-0" />
              <div className="flex flex-col text-left leading-none">
                <span className="text-[9px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                  Simulated Time
                </span>
                <span className="font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                  {state.sim_time_str}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        onModeChange={onModeChange}
        onSelectNode={onSelectNode || (() => {})}
        onOpenTutorial={onOpenTutorial}
        isRunning={state.is_running}
      />
    </>
  );
};
