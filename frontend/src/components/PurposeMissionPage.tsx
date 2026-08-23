import { 
  ShieldCheck, 
  Zap, 
  TrendingUp, 
  Lock, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Building2 
} from 'lucide-react';
import type { ViewMode } from '../types';
import { TactileButton } from './ui/TactileButton';
import { BorderBeam } from './ui/BorderBeam';
import { SpotlightCard } from './ui/SpotlightCard';

interface PurposeMissionPageProps {
  onSwitchMode: (mode: ViewMode) => void;
}

export const PurposeMissionPage: React.FC<PurposeMissionPageProps> = ({ onSwitchMode }) => {
  const comparisonData = [
    {
      feature: 'Real-Time AC-OPF Physics Enforcement (Kirchhoff\'s Laws)',
      aethergrid: true,
      netMetering: false,
      genericWeb3: false,
      classicScada: true,
      whyItMatters: 'Prevents transformer burnout, line thermal overloads, and feeder overvoltages before trades clear.',
    },
    {
      feature: 'Peer-to-Peer Double Auction (Fair Midpoint Pricing ~₹4.50/kWh)',
      aethergrid: true,
      netMetering: false,
      genericWeb3: true,
      classicScada: false,
      whyItMatters: 'Prosumers earn 2x more than feed-in tariffs (₹2.25) while consumers save 44% vs retail (₹8.00).',
    },
    {
      feature: 'DISCOM Wheeling Revenue Toll (₹0.75/kWh automated transit fee)',
      aethergrid: true,
      netMetering: false,
      genericWeb3: false,
      classicScada: false,
      whyItMatters: 'Converts rooftop solar from a utility revenue loss into an automated revenue asset, aligning with RDSS.',
    },
    {
      feature: 'Groth16 Zero-Knowledge Privacy (Circom 2.0 zk-SNARKs)',
      aethergrid: true,
      netMetering: false,
      genericWeb3: false,
      classicScada: false,
      whyItMatters: 'Proves mathematical trade validity without exposing private household occupancy schedules to public ledgers.',
    },
    {
      feature: 'Autonomous AI Prosumer Trading Agents (Diurnal Forecasting)',
      aethergrid: true,
      netMetering: false,
      genericWeb3: false,
      classicScada: false,
      whyItMatters: 'Eliminates manual trading complexity with predictive solar irradiance and battery arbitrage algorithms.',
    },
    {
      feature: '3-Phase 4-Wire Feeder Unbalance SCADA (PVUR ≤ 2.0%)',
      aethergrid: true,
      netMetering: false,
      genericWeb3: false,
      classicScada: true,
      whyItMatters: 'Monitors neutral return current and phase voltage unbalance across residential branches.',
    },
    {
      feature: 'Citizen-Friendly UI & Transparent On-Chain Audit Receipts',
      aethergrid: true,
      netMetering: false,
      genericWeb3: true,
      classicScada: false,
      whyItMatters: 'Delivers accessible, 0-latency interactive interfaces for ordinary citizens and utility operators alike.',
    },
  ];

  return (
    <div className="space-y-12 py-6 font-sans">
      
      {/* 1. Hero Banner: The Core Purpose */}
      <div className="relative overflow-hidden rounded-md border border-stone-200/80 dark:border-stone-800/80 bg-white/65 dark:bg-[#121215]/65 backdrop-blur-md shadow-xs p-8 sm:p-12 max-w-5xl space-y-6">
        <BorderBeam size={320} duration={12} delay={0} borderWidth={1.5} />
        
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold tracking-widest text-stone-500 dark:text-stone-400 uppercase">
              Mission & Core Necessity
            </span>
            <span className="px-2.5 py-0.5 rounded-sm text-xs font-mono font-bold uppercase bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border border-stone-300 dark:border-stone-700">
              PM Surya Ghar &bull; RDSS Aligned
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.08] text-stone-950 dark:text-white">
            The Purpose of AetherGrid & What Pre-Existing Tools Fail to Solve
          </h1>

          <p className="text-stone-700 dark:text-stone-200 text-base sm:text-xl font-normal leading-relaxed max-w-4xl">
            India is deploying over 1 Crore rooftop solar systems under **PM Surya Ghar: Muft Bijli Yojana**. Yet, the lack of decentralized physical-market infrastructure threatens grid stability and economic fairness. AetherGrid was engineered to resolve the structural flaws of traditional net-metering, unconstrained crypto tokens, and isolated SCADA software.
          </p>
        </div>
      </div>

      {/* 2. The 3 Pre-Existing Approaches & Why They Fail */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
            Critical Gap Analysis
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-950 dark:text-white mt-1">
            Why Pre-Existing Tools Cannot Solve Rooftop Solar P2P Trading
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          
          {/* Card 1: Traditional Net Metering */}
          <div className="p-6 rounded-md bg-[#18181b] border border-stone-800 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-rose-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="font-bold text-base sm:text-lg text-white">1. Traditional Net Metering</h3>
              </div>
              <span className="text-xs font-mono font-bold uppercase text-stone-400 block">
                Rigid Utility Monopoly
              </span>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                Prosumers sell excess solar back to the utility at negligible buyback rates (₹2.25/kWh), while their direct next-door neighbor buys power at ₹8.00/kWh. This 70% tariff spread discourages rooftop solar investment and offers zero peer-to-peer flexibility.
              </p>
            </div>
            <div className="p-3 rounded-sm bg-[#121215] border border-stone-800 text-xs font-mono text-rose-400">
              ❌ Unfair economics & zero community participation
            </div>
          </div>

          {/* Card 2: Pure Blockchain Energy Tokens */}
          <div className="p-6 rounded-md bg-[#18181b] border border-stone-800 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-amber-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="font-bold text-base sm:text-lg text-white">2. Pure Web3 Energy Tokens</h3>
              </div>
              <span className="text-xs font-mono font-bold uppercase text-stone-400 block">
                Ignores Electrical Physics
              </span>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                Generic blockchain platforms (e.g. basic ERC-20 tokens) treat kilowatt-hours like digital coins without checking Kirchhoff's Laws. Unconstrained transactions cause real-world distribution transformer burnouts and severe feeder overvoltages ({'>'} 1.06 p.u.).
              </p>
            </div>
            <div className="p-3 rounded-sm bg-[#121215] border border-stone-800 text-xs font-mono text-amber-400">
              ❌ Violates grid physics & causes feeder trips
            </div>
          </div>

          {/* Card 3: Classic SCADA Simulation Software */}
          <div className="p-6 rounded-md bg-[#18181b] border border-stone-800 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-yellow-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="font-bold text-base sm:text-lg text-white">3. Isolated SCADA Solvers</h3>
              </div>
              <span className="text-xs font-mono font-bold uppercase text-stone-400 block">
                No Market or Privacy Layer
              </span>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                Tools like OpenDSS, GridLAB-D, or ETAP model electrical physics accurately, but lack decentralized double auction market clearing, zero-knowledge privacy for households, and automated wheeling fee collection mechanisms for utilities.
              </p>
            </div>
            <div className="p-3 rounded-sm bg-[#121215] border border-stone-800 text-xs font-mono text-yellow-400">
              ❌ No economic marketplace or citizen privacy
            </div>
          </div>
        </div>
      </div>

      {/* 3. The 4 Unique Innovations of AetherGrid */}
      <div className="space-y-4 pt-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
            Unified Solution
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-950 dark:text-white mt-1">
            How AetherGrid Uniquely Unifies Physics, Markets, and Privacy
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          
          <SpotlightCard className="p-6 rounded-md bg-white dark:bg-[#18181b] border border-stone-200 dark:border-stone-800 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-sm bg-stone-900 text-white dark:bg-white dark:text-stone-950">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-stone-950 dark:text-white">1. AC-OPF Physics Guarantee</h3>
                <span className="text-xs font-mono text-stone-500 dark:text-stone-400 font-bold">Forward-Backward Sweep Solver</span>
              </div>
            </div>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Every bid and ask is evaluated against the 415V feeder digital twin. If a transaction would cause transformer overload or breach statutory 230V ±6% limits, the order is automatically constrained.
            </p>
          </SpotlightCard>

          <SpotlightCard className="p-6 rounded-md bg-white dark:bg-[#18181b] border border-stone-200 dark:border-stone-800 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-sm bg-stone-900 text-white dark:bg-white dark:text-stone-950">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-stone-950 dark:text-white">2. Double Auction & MILP Optimizer</h3>
                <span className="text-xs font-mono text-stone-500 dark:text-stone-400 font-bold">Midpoint Price Discovery (~₹4.50/kWh)</span>
              </div>
            </div>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Continuous matching with Mixed-Integer Linear Programming call auctions maximizes aggregate social welfare, ensuring prosumers earn fair returns while consumers enjoy dramatic bill savings.
            </p>
          </SpotlightCard>

          <SpotlightCard className="p-6 rounded-md bg-white dark:bg-[#18181b] border border-stone-200 dark:border-stone-800 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-sm bg-stone-900 text-white dark:bg-white dark:text-stone-950">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-stone-950 dark:text-white">3. Automated DISCOM Wheeling Toll</h3>
                <span className="text-xs font-mono text-stone-500 dark:text-stone-400 font-bold">₹0.75/kWh Utility Revenue Alignment</span>
              </div>
            </div>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Every peer-to-peer trade automatically levies a transit toll paid directly to the local distribution utility (DISCOM), ensuring utilities enthusiastically support microgrid growth under RDSS.
            </p>
          </SpotlightCard>

          <SpotlightCard className="p-6 rounded-md bg-white dark:bg-[#18181b] border border-stone-200 dark:border-stone-800 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-sm bg-stone-900 text-white dark:bg-white dark:text-stone-950">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-stone-950 dark:text-white">4. Groth16 zk-SNARK Privacy</h3>
                <span className="text-xs font-mono text-stone-500 dark:text-stone-400 font-bold">Circom 2.0 Cryptographic Receipts</span>
              </div>
            </div>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Zero-knowledge mathematical proofs verify energy conservation without revealing sensitive 15-minute smart meter load profiles, preserving total citizen privacy on immutable ledgers.
            </p>
          </SpotlightCard>
        </div>
      </div>

      {/* 4. Comprehensive Feature Comparison Table */}
      <div className="space-y-4 pt-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
            Benchmarking Matrix
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-950 dark:text-white mt-1">
            Feature Comparison: AetherGrid vs Existing Paradigms
          </h2>
        </div>

        <div className="overflow-x-auto rounded-md border border-stone-800 bg-[#121215] shadow-xl">
          <table className="w-full text-left font-sans text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#18181b] border-b border-stone-800 text-stone-300 font-mono text-xs uppercase tracking-wider">
                <th className="p-4 font-bold min-w-[260px]">Capability / Metric</th>
                <th className="p-4 font-bold text-center bg-white/10 text-white min-w-[140px]">AetherGrid</th>
                <th className="p-4 font-bold text-center text-stone-400 min-w-[130px]">Traditional Net Metering</th>
                <th className="p-4 font-bold text-center text-stone-400 min-w-[130px]">Generic Crypto Energy</th>
                <th className="p-4 font-bold text-center text-stone-400 min-w-[130px]">Classic SCADA (OpenDSS)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/80 font-medium text-stone-300">
              {comparisonData.map((row, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-bold text-white">
                    {row.feature}
                    <span className="text-[11px] text-stone-400 font-normal block mt-0.5">
                      {row.whyItMatters}
                    </span>
                  </td>
                  
                  {/* AetherGrid */}
                  <td className="p-4 text-center bg-white/5">
                    {row.aethergrid ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-400 font-mono text-xs">
                        <CheckCircle2 className="w-4 h-4" /> YES
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-stone-500 font-mono text-xs">
                        <XCircle className="w-4 h-4" /> NO
                      </span>
                    )}
                  </td>

                  {/* Net Metering */}
                  <td className="p-4 text-center">
                    {row.netMetering ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-400 font-mono text-xs">
                        <CheckCircle2 className="w-4 h-4" /> YES
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400 font-mono text-xs">
                        <XCircle className="w-4 h-4" /> NO
                      </span>
                    )}
                  </td>

                  {/* Generic Crypto */}
                  <td className="p-4 text-center">
                    {row.genericWeb3 ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-400 font-mono text-xs">
                        <CheckCircle2 className="w-4 h-4" /> YES
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400 font-mono text-xs">
                        <XCircle className="w-4 h-4" /> NO
                      </span>
                    )}
                  </td>

                  {/* Classic SCADA */}
                  <td className="p-4 text-center">
                    {row.classicScada ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-400 font-mono text-xs">
                        <CheckCircle2 className="w-4 h-4" /> YES
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400 font-mono text-xs">
                        <XCircle className="w-4 h-4" /> NO
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Navigation Action Strip */}
      <div className="p-8 rounded-md bg-[#18181b] border border-stone-800 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-xl">
          <h3 className="text-xl font-black text-white">Experience AetherGrid Live</h3>
          <p className="text-sm text-stone-400">
            Launch the citizen prosumer terminal, inspect the 415V SCADA digital twin, or run autonomous market clearing simulations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <TactileButton
            onClick={() => onSwitchMode('prosumer')}
            variant="primary"
            size="md"
            className="text-xs sm:text-sm font-bold rounded-sm px-5 py-2.5"
            icon={<ArrowRight className="w-4 h-4" />}
          >
            Launch Prosumer View
          </TactileButton>

          <TactileButton
            onClick={() => onSwitchMode('operator')}
            variant="secondary"
            size="md"
            className="text-xs sm:text-sm font-bold rounded-sm px-5 py-2.5"
            icon={<ShieldCheck className="w-4 h-4" />}
          >
            Open Substation SCADA
          </TactileButton>
        </div>
      </div>
    </div>
  );
};
