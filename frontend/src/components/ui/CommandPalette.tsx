import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  LayoutDashboard, 
  User, 
  ShieldCheck, 
  Sparkles, 
  Flame, 
  Sun, 
  CloudRain, 
  Play, 
  Pause, 
  SkipForward, 
  RotateCcw, 
  Home,
  X,
  HelpCircle
} from 'lucide-react';
import type { ViewMode, WeatherCondition } from '../../types';
import { simClient, API_BASE } from '../../services/api';

export interface CommandItem {
  id: string;
  title: string;
  section: string;
  icon?: React.ReactNode;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onModeChange: (mode: ViewMode) => void;
  onSelectNode: (nodeId: string) => void;
  onOpenTutorial?: () => void;
  isRunning?: boolean;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onModeChange,
  onSelectNode,
  onOpenTutorial,
  isRunning = false,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const commands: CommandItem[] = [
    // Help & Guides
    {
      id: 'open-tutorial',
      title: 'Start Interactive Step-by-Step Tutorial Tour',
      section: 'Help & Guides',
      icon: <HelpCircle className="w-4 h-4 text-stone-900 dark:text-white" />,
      shortcut: 'H',
      action: () => { onOpenTutorial?.(); onClose(); },
    },

    // Navigation
    {
      id: 'nav-overview',
      title: 'Go to Overview Dashboard',
      section: 'Navigation',
      icon: <LayoutDashboard className="w-4 h-4 text-stone-900 dark:text-white" />,
      shortcut: '1',
      action: () => { onModeChange('overview'); onClose(); },
    },
    {
      id: 'nav-prosumer',
      title: 'Open Prosumer Market Terminal',
      section: 'Navigation',
      icon: <User className="w-4 h-4 text-stone-900 dark:text-white" />,
      shortcut: '2',
      action: () => { onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'nav-operator',
      title: 'Open DISCOM Substation SCADA',
      section: 'Navigation',
      icon: <ShieldCheck className="w-4 h-4 text-stone-900 dark:text-white" />,
      shortcut: '3',
      action: () => { onModeChange('operator'); onClose(); },
    },
    {
      id: 'nav-purpose',
      title: 'Why AetherGrid? Purpose & Problem It Solves',
      section: 'Navigation',
      icon: <Sparkles className="w-4 h-4 text-stone-900 dark:text-white" />,
      shortcut: '4',
      action: () => { onModeChange('purpose'); onClose(); },
    },

    // Simulation Controls
    {
      id: 'sim-toggle',
      title: isRunning ? 'Pause Simulation' : 'Resume Simulation',
      section: 'Simulation',
      icon: isRunning ? <Pause className="w-4 h-4 text-stone-900 dark:text-white" /> : <Play className="w-4 h-4 text-stone-900 dark:text-white fill-current" />,
      shortcut: 'Space',
      action: () => { 
        if (isRunning) simClient.pause(); else simClient.play();
        onClose();
      },
    },
    {
      id: 'sim-step',
      title: 'Step Simulation Forward (+15 Minutes)',
      section: 'Simulation',
      icon: <SkipForward className="w-4 h-4 text-stone-900 dark:text-white" />,
      shortcut: 'S',
      action: () => { simClient.step(); onClose(); },
    },
    {
      id: 'sim-speed-1',
      title: 'Set Simulation Speed to Normal (1x)',
      section: 'Simulation',
      icon: <Play className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { simClient.setSpeed(1); onClose(); },
    },
    {
      id: 'sim-speed-5',
      title: 'Set Simulation Speed to Fast (5x)',
      section: 'Simulation',
      icon: <Play className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { simClient.setSpeed(5); onClose(); },
    },
    {
      id: 'sim-speed-10',
      title: 'Set Simulation Speed to Turbo (10x)',
      section: 'Simulation',
      icon: <Play className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { simClient.setSpeed(10); onClose(); },
    },
    {
      id: 'sim-reset',
      title: 'Reset Simulation Clock (Day 1, 06:00 AM)',
      section: 'Simulation',
      icon: <RotateCcw className="w-4 h-4 text-stone-900 dark:text-white" />,
      shortcut: 'R',
      action: () => { simClient.reset(); onClose(); },
    },

    // Weather Dispatching
    {
      id: 'weather-sunny',
      title: 'Set Weather to Sunny (Peak Solar Noon)',
      section: 'Weather & Dispatch',
      icon: <Sun className="w-4 h-4 text-stone-900 dark:text-amber-400" />,
      action: () => { simClient.setWeather('sunny' as WeatherCondition); onClose(); },
    },
    {
      id: 'weather-rainy',
      title: 'Set Weather to Rainy (Heavy Cloud Cover)',
      section: 'Weather & Dispatch',
      icon: <CloudRain className="w-4 h-4 text-stone-900 dark:text-stone-300" />,
      action: () => { simClient.setWeather('rainy' as WeatherCondition); onClose(); },
    },

    // Scenarios
    {
      id: 'scenario-normal',
      title: 'Trigger Scenario: Baseline Feeder Operation',
      section: 'Scenarios',
      icon: <Flame className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { simClient.triggerScenario('normal'); onClose(); },
    },
    {
      id: 'scenario-high-solar',
      title: 'Trigger Scenario: Peak Solar Noon Surge (Surplus)',
      section: 'Scenarios',
      icon: <Flame className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { simClient.triggerScenario('high_solar'); onClose(); },
    },
    {
      id: 'scenario-ev-surge',
      title: 'Trigger Scenario: Evening Peak Demand Surge (EVs)',
      section: 'Scenarios',
      icon: <Flame className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { simClient.triggerScenario('ev_surge'); onClose(); },
    },
    {
      id: 'scenario-cloud-drop',
      title: 'Trigger Scenario: Sudden Cloud Intermittency (-70%)',
      section: 'Scenarios',
      icon: <Flame className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { simClient.triggerScenario('cloud_drop'); onClose(); },
    },
    {
      id: 'scenario-feeder-stress',
      title: 'Trigger Scenario: Severe Overvoltage Stress Alert',
      section: 'Scenarios',
      icon: <Flame className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { simClient.triggerScenario('feeder_stress'); onClose(); },
    },

    // Market Actions
    {
      id: 'market-clear',
      title: 'Clear Continuous Double Auction (MILP Matching)',
      section: 'Market & Optimization',
      icon: <Sparkles className="w-4 h-4 text-stone-900 dark:text-white" />,
      shortcut: 'M',
      action: async () => {
        try {
          await fetch(`${API_BASE}/market/clear-social-welfare`, { method: 'POST' });
        } catch {
          // Ignored
        }
        onClose();
      },
    },

    // Quick Node Jump Shortcuts
    {
      id: 'node-1',
      title: 'Inspect Node 1: Sharma Household (5kW Solar • Bus #1)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_1'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-2',
      title: 'Inspect Node 2: Verma Residence (3kW Solar • Bus #2)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_2'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-3',
      title: 'Inspect Node 3: Patel Villa (5kW + 5kWh BESS • Bus #3)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_3'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-4',
      title: 'Inspect Node 4: Gupta Supermarket (10kW Solar • Bus #4)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_4'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-5',
      title: 'Inspect Node 5: Community Fast EV Charging (Bus #5)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_5'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-6',
      title: 'Inspect Node 6: Mehta Household (4kW Solar • Bus #6)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_6'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-7',
      title: 'Inspect Node 7: Singh Bakery (6kW Solar • Bus #7)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_7'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-8',
      title: 'Inspect Node 8: Reddy Residence (Pure Consumer • Bus #8)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_8'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-9',
      title: 'Inspect Node 9: Joshi Clinic (8kW + 10kWh BESS • Bus #9)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_9'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-10',
      title: 'Inspect Node 10: Primary School (12kW Solar • Bus #10)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_10'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-11',
      title: 'Inspect Node 11: Khan Apartment (Pure Consumer • Bus #11)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_11'); onModeChange('prosumer'); onClose(); },
    },
    {
      id: 'node-12',
      title: 'Inspect Node 12: Microgrid Battery Hub (25kWh BESS • Bus #12)',
      section: 'Microgrid Nodes',
      icon: <Home className="w-4 h-4 text-stone-900 dark:text-white" />,
      action: () => { onSelectNode('node_12'); onModeChange('prosumer'); onClose(); },
    },
  ];

  const filtered = commands.filter((cmd) =>
    cmd.title.toLowerCase().includes(query.toLowerCase()) ||
    cmd.section.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        filtered[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-md flex items-start justify-center pt-16 sm:pt-24 px-4 animate-in fade-in duration-200">
      
      {/* Apple Liquid Glass Floating Command Dialog */}
      <div 
        className="relative w-full max-w-2xl liquid-glass rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
        onKeyDown={handleKeyDown}
      >
        {/* Specular Optic Top Reflection Highlight */}
        <div className="absolute top-0 inset-x-10 h-px bg-gradient-to-r from-transparent via-white/95 dark:via-white/50 to-transparent pointer-events-none" />

        {/* Liquid Glass Search Input Field */}
        <div className="p-4 pb-3 border-b border-white/20 dark:border-white/10">
          <div className="relative flex items-center px-4 py-3 rounded-full liquid-glass-pill gap-3 shadow-xs">
            <Search className="w-5 h-5 text-stone-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search commands, nodes, scenarios, or weather..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              className="w-full text-sm text-stone-950 dark:text-white font-medium placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none bg-transparent"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-stone-400 hover:text-stone-900 dark:hover:text-white p-1 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Liquid Glass Command Items List */}
        <div className="max-h-[380px] overflow-y-auto p-3 space-y-1.5 font-sans">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-stone-400 dark:text-stone-500 font-mono">
              No matching commands or actions found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => item.action()}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 text-xs font-medium cursor-pointer transition-all duration-150 ${
                    isSelected
                      ? 'bg-white text-stone-950 shadow-md scale-[1.01] border border-white/40'
                      : 'text-stone-800 dark:text-stone-200 hover:bg-white/10 dark:hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-stone-100 text-stone-950' : 'bg-white/10 text-stone-300'}`}>
                      {item.icon}
                    </div>
                    <span className="truncate font-semibold text-sm">{item.title}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[10px] uppercase font-mono tracking-wider font-bold ${
                      isSelected 
                        ? 'text-stone-600' 
                        : 'text-stone-400'
                    }`}>
                      {item.section}
                    </span>
                    {item.shortcut && (
                      <kbd className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${
                        isSelected 
                          ? 'bg-stone-200 text-stone-900 border-stone-300'
                          : 'bg-white/10 text-stone-300 border-white/15'
                      }`}>
                        {item.shortcut}
                      </kbd>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Liquid Glass Command Palette Footer */}
        <div className="px-5 py-3 bg-white/10 dark:bg-black/20 border-t border-white/15 dark:border-white/10 flex items-center justify-between text-xs text-stone-400 font-mono backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1.5 py-0.5 bg-white/15 dark:bg-white/10 border border-white/20 rounded text-[10px] text-white">↑↓</kbd> Navigate</span>
            <span><kbd className="px-1.5 py-0.5 bg-white/15 dark:bg-white/10 border border-white/20 rounded text-[10px] text-white">↵</kbd> Select</span>
            <span><kbd className="px-1.5 py-0.5 bg-white/15 dark:bg-white/10 border border-white/20 rounded text-[10px] text-white">ESC</kbd> Close</span>
          </div>
          <span className="font-bold text-stone-300">AetherGrid Command</span>
        </div>
      </div>
    </div>
  );
};
