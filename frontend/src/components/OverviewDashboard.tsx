import React from 'react';
import type { SimulationState, ViewMode } from '../types';
import { 
  ArrowRight,
  User,
  Building,
  Zap,
  Cpu,
  Scale,
  Lock,
  HelpCircle
} from 'lucide-react';
import { SpotlightCard } from './ui/SpotlightCard';
import { TactileButton } from './ui/TactileButton';
import { BorderBeam } from './ui/BorderBeam';
import { SimulationController } from './ui/SimulationController';
import { InteractiveArchitectureDiagram } from './ui/InteractiveArchitectureDiagram';

interface OverviewDashboardProps {
  state: SimulationState;
  onSwitchMode: (mode: ViewMode) => void;
  onSelectNode: (nodeId: string) => void;
  onOpenTutorial?: () => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  state,
  onSwitchMode,
  onOpenTutorial,
}) => {
  const { grid_metrics, nodes } = state;
  const healthyNodesCount = nodes.filter(n => n.voltage_status === 'normal').length;
  const isGridHealthy = healthyNodesCount === nodes.length;

  return (
    <div className="space-y-12 py-6">
      {/* 1. Translucent Frosted Glass Square Hero Section */}
      <div className="relative overflow-hidden rounded-md border border-stone-200/80 dark:border-stone-800/80 bg-white/65 dark:bg-[#121215]/65 backdrop-blur-md shadow-xs p-8 sm:p-12 md:p-14 max-w-5xl space-y-6 transition-colors duration-200">
        <BorderBeam size={320} duration={12} delay={0} borderWidth={1.5} />
        
        <div className="relative z-10 space-y-6">
          <span className="text-xs sm:text-sm font-mono font-bold tracking-widest text-stone-500 dark:text-stone-400 uppercase block">
            PM Surya Ghar &bull; AC-OPF Protocol
          </span>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-[1.06] text-stone-950 dark:text-white">
            Decentralized Zero-Knowledge Microgrid.
          </h1>

          <p className="text-stone-700 dark:text-stone-200 text-lg sm:text-2xl md:text-3xl font-normal leading-relaxed max-w-4xl">
            Peer-to-peer clean energy trading for Indian rooftop solar prosumers. Physics-guaranteed by AC Optimal Power Flow, settled via Groth16 cryptographic proofs, and aligned with DISCOM wheeling revenues.
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-4">
            <TactileButton
              onClick={() => onSwitchMode('prosumer')}
              variant="primary"
              size="lg"
              className="text-sm sm:text-base font-bold px-6 py-3 rounded-md"
              icon={<User className="w-5 h-5" />}
            >
              Launch Prosumer Terminal
            </TactileButton>

            <TactileButton
              onClick={() => onSwitchMode('operator')}
              variant="secondary"
              size="lg"
              className="text-sm sm:text-base font-bold px-6 py-3 rounded-md"
              icon={<Building className="w-5 h-5" />}
            >
              Open Substation SCADA
            </TactileButton>

            {onOpenTutorial && (
              <TactileButton
                onClick={onOpenTutorial}
                variant="secondary"
                size="lg"
                className="text-sm sm:text-base font-bold px-6 py-3 rounded-md border-stone-400 dark:border-stone-600 bg-stone-100 dark:bg-[#18181b]"
                icon={<HelpCircle className="w-5 h-5 text-stone-900 dark:text-white" />}
              >
                Guided Step-by-Step Tour
              </TactileButton>
            )}
          </div>
        </div>
      </div>

      {/* 2. Feeder Environment & Simulation Controls */}
      <div className="space-y-3">
        <span className="text-xs sm:text-sm font-mono font-bold tracking-widest text-stone-500 dark:text-stone-400 uppercase block">
          Simulation Timeline & Weather Dispatch
        </span>
        <SimulationController state={state} />
      </div>

      {/* 3. Spacious Two-Column Action Portals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* Prosumer Terminal Portal */}
        <SpotlightCard className="relative p-8 sm:p-10 border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#121215] rounded-md flex flex-col justify-between space-y-8">
          <BorderBeam size={260} duration={10} delay={0} borderWidth={1.5} />
          <div className="space-y-3">
            <span className="text-xs font-mono text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider block">Citizen Energy Market</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-stone-950 dark:text-white">Prosumer Trading Terminal</h2>
            <p className="text-base sm:text-lg text-stone-600 dark:text-stone-300 font-normal leading-relaxed">
              Experience the microgrid as a solar-powered household. Inspect real-time rooftop generation, manage AI battery schedules, and place bids or asks on the double auction order book.
            </p>
          </div>
          <button
            onClick={() => onSwitchMode('prosumer')}
            className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 hover:text-stone-600 dark:hover:text-stone-300 transition-colors cursor-pointer group"
          >
            <span>Enter Citizen Terminal</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </SpotlightCard>

        {/* DISCOM SCADA Portal */}
        <SpotlightCard className="relative p-8 sm:p-10 border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#121215] rounded-md flex flex-col justify-between space-y-8">
          <BorderBeam size={260} duration={10} delay={5} borderWidth={1.5} />
          <div className="space-y-3">
            <span className="text-xs font-mono text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider block">Utility Digital Twin</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-stone-950 dark:text-white">DISCOM Command SCADA</h2>
            <p className="text-base sm:text-lg text-stone-600 dark:text-stone-300 font-normal leading-relaxed">
              Monitor the 415V radial feeder across 12 smart nodes. Enforce statutory voltage envelopes (230V ±6%), track transformer loading, and review automated wheeling toll collections.
            </p>
          </div>
          <button
            onClick={() => onSwitchMode('operator')}
            className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 hover:text-stone-600 dark:hover:text-stone-300 transition-colors cursor-pointer group"
          >
            <span>Open SCADA Command</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </SpotlightCard>
      </div>

      {/* 4. Interactive System Architecture Explorer */}
      <InteractiveArchitectureDiagram
        state={state}
        onSwitchMode={onSwitchMode}
      />

      {/* 5. Minimalist Live State Strip */}
      <div className="pt-6 border-t border-stone-200/80 dark:border-stone-800">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm sm:text-base">
          <div className="space-y-1">
            <span className="text-stone-500 dark:text-stone-400 font-mono flex items-center gap-1.5 font-bold text-xs sm:text-sm">
              <Zap className="w-4 h-4 text-stone-700 dark:text-stone-300" /> Feeder Voltage
            </span>
            <span className="font-bold text-stone-900 dark:text-stone-100 block">
              {isGridHealthy ? 'Nominal (230V ±6%)' : 'Dynamic Regulation Active'}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-stone-500 dark:text-stone-400 font-mono flex items-center gap-1.5 font-bold text-xs sm:text-sm">
              <Cpu className="w-4 h-4 text-stone-700 dark:text-stone-300" /> Transformer Stress
            </span>
            <span className="font-bold text-stone-900 dark:text-stone-100 block">
              {grid_metrics.transformer_status === 'normal' ? 'Safe Thermal Margin' : 'High Demand'}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-stone-500 dark:text-stone-400 font-mono flex items-center gap-1.5 font-bold text-xs sm:text-sm">
              <Scale className="w-4 h-4 text-stone-700 dark:text-stone-300" /> Auction Matching
            </span>
            <span className="font-bold text-stone-900 dark:text-stone-100 block">
              Continuous Double Auction
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-stone-500 dark:text-stone-400 font-mono flex items-center gap-1.5 font-bold text-xs sm:text-sm">
              <Lock className="w-4 h-4 text-stone-700 dark:text-stone-300" /> zk-SNARK Privacy
            </span>
            <span className="font-bold text-stone-900 dark:text-stone-100 block">
              Groth16 Verifier Active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
