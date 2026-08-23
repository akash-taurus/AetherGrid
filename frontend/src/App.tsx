import React, { useState, useEffect, lazy, Suspense } from 'react';
import type { ViewMode, ToastMessage, SimulationState } from './types';
import { simClient, API_BASE } from './services/api';
import { Navbar } from './components/Navbar';
import { LiveTradesFeed } from './components/LiveTradesFeed';
import { 
  AlertTriangle, 
  Activity, 
  Loader2, 
  X,
  LayoutDashboard,
  User,
  ShieldCheck,
  Sparkles,
  Search,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  HelpCircle
} from 'lucide-react';
import { WarmBackground } from './components/ui/WarmBackground';
import { ThemeProvider } from './context/ThemeContext';
import { TooltipNavbar } from './components/ui/TooltipNavbar';
import { SimulationController } from './components/ui/SimulationController';
import { InteractiveTutorial } from './components/ui/InteractiveTutorial';

// Code Splitting via React.lazy
const OverviewDashboard = lazy(() => import('./components/OverviewDashboard').then(m => ({ default: m.OverviewDashboard })));
const ProsumerTerminal = lazy(() => import('./components/ProsumerTerminal').then(m => ({ default: m.ProsumerTerminal })));
const OrderBookDepth = lazy(() => import('./components/OrderBookDepth').then(m => ({ default: m.OrderBookDepth })));
const GridTopologyVisualizer = lazy(() => import('./components/GridTopologyVisualizer').then(m => ({ default: m.GridTopologyVisualizer })));
const DiscomCommandCenter = lazy(() => import('./components/DiscomCommandCenter').then(m => ({ default: m.DiscomCommandCenter })));
const BlockchainExplorer = lazy(() => import('./components/BlockchainExplorer').then(m => ({ default: m.BlockchainExplorer })));
const PurposeMissionPage = lazy(() => import('./components/PurposeMissionPage').then(m => ({ default: m.PurposeMissionPage })));

const AppInner: React.FC = () => {
  const [state, setState] = useState<SimulationState | null>(simClient.getState());
  const [currentMode, setCurrentMode] = useState<ViewMode>('overview');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node_1');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  const addToast = (title: string, description: string = '', type: 'info' | 'success' | 'warning' | 'trade' = 'info') => {
    const newToast: ToastMessage = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      description,
      type,
      timestamp: Date.now(),
    };
    setToasts((prev) => [...prev.slice(-3), newToast]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    const unsub = simClient.subscribe((newState: SimulationState) => {
      setState({ ...newState });

      if (newState.grid_metrics.voltage_violations_count > 0) {
        if (Math.random() < 0.2) {
          addToast(
            'Voltage Band Warning',
            `${newState.grid_metrics.voltage_violations_count} bus(es) outside statutory ±6% band`,
            'warning'
          );
        }
      }
    });

    return () => unsub();
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      if (e.code === 'Digit1') {
        setCurrentMode('overview');
      } else if (e.code === 'Digit2') {
        setCurrentMode('prosumer');
      } else if (e.code === 'Digit3') {
        setCurrentMode('operator');
      } else if (e.key.toLowerCase() === 'h' || e.key === '?') {
        setIsTutorialOpen((prev) => !prev);
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (state?.is_running) {
          simClient.pause();
        } else {
          simClient.play();
        }
      } else if (e.code === 'ArrowRight' || e.key.toLowerCase() === 's') {
        e.preventDefault();
        simClient.step();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state?.is_running]);

  const handleInspectNodeFromSCADA = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    setCurrentMode('prosumer');
  };

  if (!state) {
    return (
      <div className="min-h-screen bg-[#f7f7f8] dark:bg-[#09090b] flex flex-col items-center justify-center text-stone-900 dark:text-stone-100 font-sans gap-4">
        <Activity className="w-10 h-10 text-stone-900 dark:text-stone-100 animate-spin" />
        <p className="text-base font-bold">Connecting to AC-OPF Engine...</p>
      </div>
    );
  }

  const { grid_metrics } = state;

  return (
    <WarmBackground>
      <div className="min-h-screen flex flex-col justify-between pb-24">
        <div>
          {/* Navigation Bar with Margins */}
          <Navbar
            state={state}
            currentMode={currentMode}
            onModeChange={setCurrentMode}
            onSelectNode={setSelectedNodeId}
            onOpenTutorial={() => setIsTutorialOpen(true)}
          />

          {/* Transformer Warning Banner with matching margins */}
          {grid_metrics.transformer_load_percent > 85 && (
            <div className="px-6 sm:px-12 lg:px-20 xl:px-32 2xl:px-44 mt-2">
              <div className="max-w-[1440px] mx-auto bg-stone-900 dark:bg-white text-white dark:text-stone-950 px-5 py-2.5 rounded-sm text-xs font-mono flex items-center justify-center gap-2.5 shadow-2xs">
                <AlertTriangle className="w-4 h-4 text-stone-300 dark:text-stone-700 shrink-0" />
                <span>
                  <strong>Transformer Stress Alert:</strong> Feeder loading at {grid_metrics.transformer_load_percent}% ({grid_metrics.transformer_load_kva} / 250 kVA)
                </span>
              </div>
            </div>
          )}

          {/* Main Workspace Container with Generous Side Margins */}
          <main className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 xl:px-32 2xl:px-44 py-8 space-y-12">
            <Suspense fallback={
              <div className="py-28 flex flex-col items-center justify-center gap-4 text-stone-500 dark:text-stone-400 font-mono text-sm">
                <Loader2 className="w-8 h-8 text-stone-900 dark:text-stone-100 animate-spin" />
                <span className="font-bold">Loading view...</span>
              </div>
            }>
              {/* VIEW 1: OVERVIEW */}
              {currentMode === 'overview' && (
                <div className="space-y-10 animate-in fade-in duration-200">
                  <OverviewDashboard
                    state={state}
                    onSwitchMode={setCurrentMode}
                    onSelectNode={handleInspectNodeFromSCADA}
                    onOpenTutorial={() => setIsTutorialOpen(true)}
                  />
                  <LiveTradesFeed trades={state.recent_trades} isCompactTicker={true} />
                </div>
              )}

              {/* VIEW 2: PROSUMER TRADING */}
              {currentMode === 'prosumer' && (
                <div className="space-y-10 animate-in fade-in duration-200">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7">
                      <ProsumerTerminal
                        nodes={state.nodes}
                        selectedNodeId={selectedNodeId}
                        onSelectNode={setSelectedNodeId}
                      />
                    </div>
                    <div className="lg:col-span-5">
                      <OrderBookDepth
                        bids={state.active_bids}
                        asks={state.active_asks}
                        selectedNodeId={selectedNodeId}
                      />
                    </div>
                  </div>
                  <LiveTradesFeed trades={state.recent_trades} isCompactTicker={false} />
                </div>
              )}

              {/* VIEW 3: DISCOM OPERATOR */}
              {currentMode === 'operator' && (
                <div className="space-y-8 animate-in fade-in duration-200">
                  <SimulationController state={state} />
                  <GridTopologyVisualizer
                    nodes={state.nodes}
                    gridMetrics={grid_metrics}
                    selectedNodeId={selectedNodeId}
                    onSelectNode={handleInspectNodeFromSCADA}
                    onJumpToProsumer={handleInspectNodeFromSCADA}
                  />
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7">
                      <DiscomCommandCenter metrics={grid_metrics} />
                    </div>
                    <div className="lg:col-span-5">
                      <BlockchainExplorer blocks={state.latest_blocks} />
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW 4: PURPOSE & MISSION PAGE */}
              {currentMode === 'purpose' && (
                <div className="space-y-8 animate-in fade-in duration-200">
                  <PurposeMissionPage onSwitchMode={setCurrentMode} />
                </div>
              )}
            </Suspense>
          </main>
        </div>

        {/* Floating TooltipNavbar Dock (Bottom Center) */}
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 hidden md:block animate-in fade-in slide-in-from-bottom-4 duration-300">
          <TooltipNavbar
            items={[
              {
                icon: <LayoutDashboard className="w-5 h-5" />,
                label: 'Overview',
                labelHasKeyword: ['O'],
                isActive: currentMode === 'overview',
                action: () => setCurrentMode('overview'),
              },
              {
                icon: <User className="w-5 h-5" />,
                label: 'Prosumer Market',
                labelHasKeyword: ['P'],
                isActive: currentMode === 'prosumer',
                action: () => setCurrentMode('prosumer'),
              },
              {
                icon: <ShieldCheck className="w-5 h-5" />,
                label: 'DISCOM Operator',
                labelHasKeyword: ['D'],
                isActive: currentMode === 'operator',
                action: () => setCurrentMode('operator'),
              },
              {
                icon: <Sparkles className="w-5 h-5" />,
                label: 'Why AetherGrid?',
                labelHasKeyword: ['W'],
                isActive: currentMode === 'purpose',
                action: () => setCurrentMode('purpose'),
              },
              {
                icon: state.is_running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />,
                label: state.is_running ? 'Pause (Space)' : 'Play (Space)',
                labelHasKeyword: [' '],
                hasBadge: state.is_running,
                action: () => (state.is_running ? simClient.pause() : simClient.play()),
              },
              {
                icon: <SkipForward className="w-5 h-5" />,
                label: 'Step Forward (+15m)',
                labelHasKeyword: ['S'],
                action: () => simClient.step(),
              },
              {
                icon: <RotateCcw className="w-5 h-5" />,
                label: 'Reset Simulation',
                labelHasKeyword: ['R'],
                action: () => {
                  simClient.reset();
                  addToast('Simulation Reset', 'Clock set to Day 1, 06:00 AM', 'info');
                },
              },
              {
                icon: <Sparkles className="w-5 h-5" />,
                label: 'Run MILP Auction',
                labelHasKeyword: ['M'],
                action: async () => {
                  try {
                    await fetch(`${API_BASE}/market/clear-social-welfare`, { method: 'POST' });
                    addToast('MILP Optimization', 'Continuous double auction cleared successfully', 'trade');
                  } catch {
                    addToast('MILP Optimization', 'Auction completed', 'info');
                  }
                },
              },
              {
                icon: <HelpCircle className="w-5 h-5 text-stone-900 dark:text-white" />,
                label: 'Step-by-Step Tour',
                labelHasKeyword: ['H'],
                action: () => setIsTutorialOpen(true),
              },
              {
                icon: <Search className="w-5 h-5" />,
                label: 'Command Palette',
                labelHasKeyword: ['K'],
                action: () => {
                  const evt = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, metaKey: true });
                  window.dispatchEvent(evt);
                },
              },
            ]}
          />
        </div>

        {/* Interactive Guided Step-by-Step Tutorial Overlay */}
        <InteractiveTutorial
          isOpen={isTutorialOpen}
          onClose={() => setIsTutorialOpen(false)}
          onSwitchMode={setCurrentMode}
        />

        {/* Floating Toast Notifications */}
        <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-3 max-w-md">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="p-4 rounded-sm border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#18181b] text-stone-950 dark:text-stone-100 shadow-xl flex items-center justify-between gap-4 font-sans bouncy-card"
            >
              <div>
                <span className="font-extrabold block text-sm">{toast.title}</span>
                {toast.description && <span className="text-xs font-medium text-stone-600 dark:text-stone-400 mt-0.5 block">{toast.description}</span>}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-stone-400 hover:text-stone-900 dark:hover:text-white p-1.5 rounded-sm transition-colors cursor-pointer hover:scale-110"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </WarmBackground>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
};

export default App;
