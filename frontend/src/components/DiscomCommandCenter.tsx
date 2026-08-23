import React, { useState, useEffect } from 'react';
import type { GridMetrics } from '../types';
import { 
  Building, 
  Coins, 
  Leaf, 
  Activity, 
  ShieldCheck, 
  Zap, 
  Download,
  Gauge
} from 'lucide-react';
import { WarmGlowBadge } from './ui/WarmGlowBadge';
import { TactileButton } from './ui/TactileButton';
import { LiquidWaveFill } from './ui/LiquidWaveFill';
import { NumberTicker } from './ui/NumberTicker';
import { API_ROOT } from '../services/api';

interface DiscomCommandCenterProps {
  metrics: GridMetrics;
}

interface ThreePhaseData {
  phase_a_voltage_v: number;
  phase_b_voltage_v: number;
  phase_c_voltage_v: number;
  phase_average_v: number;
  pvur_percent: number;
  neutral_current_amps: number;
  is_phase_unbalanced: boolean;
  status: string;
}

export const DiscomCommandCenter: React.FC<DiscomCommandCenterProps> = ({ metrics }) => {
  const [threePhase, setThreePhase] = useState<ThreePhaseData>({
    phase_a_voltage_v: 231.2,
    phase_b_voltage_v: 228.4,
    phase_c_voltage_v: 227.1,
    phase_average_v: 228.9,
    pvur_percent: 1.05,
    neutral_current_amps: 14.8,
    is_phase_unbalanced: false,
    status: "NORMAL"
  });

  useEffect(() => {
    fetch(`${API_ROOT}/api/grid/three-phase`)
      .then((res) => res.json())
      .then((data) => {
        if (data.pvur_percent !== undefined) {
          setThreePhase(data);
        }
      })
      .catch(() => {
        // Fallback
      });
  }, [metrics]);

  const exportGridReport = () => {
    const report = `================================================================================
AETHERGRID DISCOM GRID & WHEELING AUDIT REPORT
Generated at: ${new Date().toISOString()}
================================================================================
Transformer Rated Capacity: 250 kVA
Current Transformer Load:   ${metrics.transformer_load_kva} kVA (${metrics.transformer_load_percent}%)
Transformer Status:         ${metrics.transformer_status.toUpperCase()}
Reverse Power Flow:         ${metrics.reverse_power_flow ? `YES (${metrics.reverse_power_kw} kW)` : 'NO'}

3-PHASE UNBALANCE & SCADA METRICS:
Phase A (L1):               ${threePhase.phase_a_voltage_v} V
Phase B (L2):               ${threePhase.phase_b_voltage_v} V
Phase C (L3):               ${threePhase.phase_c_voltage_v} V
Phase Voltage Unbalance:    ${threePhase.pvur_percent}% (IEEE Limit <= 2.0%)
Neutral Current Return:     ${threePhase.neutral_current_amps} A

ELECTRICAL ENVELOPE:
Voltage Minimum (pu):       ${metrics.min_voltage_pu} pu
Voltage Maximum (pu):       ${metrics.max_voltage_pu} pu
Statutory Violations:       ${metrics.voltage_violations_count}
Distribution Line Losses:   ${metrics.total_line_losses_kw} kW (50mm² Conductor)

MARKET & FINANCIAL SUMMARY:
Total Solar Generation:     ${metrics.total_solar_generation_kw} kW
Total Microgrid Demand:     ${metrics.total_demand_kw} kW
P2P Energy Traded:          ${metrics.p2p_trade_volume_kwh} kWh
Accumulated Wheeling Toll:  ₹${metrics.discom_wheeling_revenue_inr.toFixed(2)} (₹0.75/kWh)
Carbon Offset Avoided:      ${metrics.carbon_offset_kg_co2.toFixed(1)} kg CO2
================================================================================`;

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DISCOM_Grid_Audit_${Date.now()}.txt`;
    a.click();
  };

  return (
    <div className="bouncy-card bg-white dark:bg-[#121215] border border-stone-200 dark:border-stone-800 rounded-md p-6 sm:p-8 space-y-6 transition-colors duration-200">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-900 dark:text-white">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-stone-900 dark:text-white">DISCOM Command Center</h3>
            <p className="text-sm text-stone-500 dark:text-stone-400 font-medium">Substation SCADA & power quality limits</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex flex-col gap-1 w-40 bg-stone-50 dark:bg-[#18181b] p-2.5 rounded-sm border border-stone-200 dark:border-stone-800 font-mono text-xs">
            <div className="flex justify-between text-stone-700 dark:text-stone-300">
              <span className="font-bold">DT Load:</span>
              <span className="font-black text-stone-900 dark:text-white">{metrics.transformer_load_percent}%</span>
            </div>
            <LiquidWaveFill percentage={metrics.transformer_load_percent} height="h-2" />
          </div>
          <TactileButton
            onClick={exportGridReport}
            variant="secondary"
            size="sm"
            className="font-mono text-xs sm:text-sm font-bold rounded-sm"
            icon={<Download className="w-4 h-4" />}
          >
            Export Audit
          </TactileButton>
          <WarmGlowBadge size="sm" className="rounded-sm text-xs">
            <ShieldCheck className="w-4 h-4" /> RDSS Compliant
          </WarmGlowBadge>
        </div>
      </div>

      {/* 4 Metric Cards with NumberTicker */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-stone-50 dark:bg-[#18181b] hover:bg-white dark:hover:bg-[#202024] p-3.5 rounded-sm border border-stone-200 dark:border-stone-800 transition-all hover:shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-1">
            <span className="text-xs sm:text-sm font-bold">Wheeling Toll</span>
            <Coins className="w-4 h-4 text-stone-700 dark:text-stone-300" />
          </div>
          <span className="text-lg sm:text-xl font-bold text-stone-900 dark:text-white font-mono block">
            <NumberTicker value={metrics.discom_wheeling_revenue_inr} prefix="₹" decimalPlaces={2} />
          </span>
          <span className="text-xs text-stone-500 dark:text-stone-400 font-mono mt-1 block">
            ₹0.75/kWh transit fee
          </span>
        </div>

        <div className="bg-stone-50 dark:bg-[#18181b] hover:bg-white dark:hover:bg-[#202024] p-3.5 rounded-sm border border-stone-200 dark:border-stone-800 transition-all hover:shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-1">
            <span className="text-xs sm:text-sm font-bold">P2P Volume</span>
            <Zap className="w-4 h-4 text-stone-700 dark:text-stone-300" />
          </div>
          <span className="text-lg sm:text-xl font-bold text-stone-900 dark:text-white font-mono block">
            <NumberTicker value={metrics.p2p_trade_volume_kwh} decimalPlaces={1} suffix=" kWh" />
          </span>
          <span className="text-xs text-stone-600 dark:text-stone-300 font-mono font-bold mt-1 block">
            Relieving substation
          </span>
        </div>

        <div className="bg-stone-50 dark:bg-[#18181b] hover:bg-white dark:hover:bg-[#202024] p-3.5 rounded-sm border border-stone-200 dark:border-stone-800 transition-all hover:shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-1">
            <span className="text-xs sm:text-sm font-bold">Carbon Avoided</span>
            <Leaf className="w-4 h-4 text-stone-700 dark:text-stone-300" />
          </div>
          <span className="text-lg sm:text-xl font-bold text-stone-900 dark:text-white font-mono block">
            <NumberTicker value={metrics.carbon_offset_kg_co2} decimalPlaces={1} suffix=" kg" />
          </span>
          <span className="text-xs text-stone-500 dark:text-stone-400 font-mono mt-1 block">
            0.82 kg CO₂/kWh
          </span>
        </div>

        <div className="bg-stone-50 dark:bg-[#18181b] hover:bg-white dark:hover:bg-[#202024] p-3.5 rounded-sm border border-stone-200 dark:border-stone-800 transition-all hover:shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-1">
            <span className="text-xs sm:text-sm font-bold">I²R Losses</span>
            <Activity className="w-4 h-4 text-stone-700 dark:text-stone-300" />
          </div>
          <span className="text-lg sm:text-xl font-bold text-stone-900 dark:text-white font-mono block">
            <NumberTicker value={metrics.total_line_losses_kw} decimalPlaces={3} suffix=" kW" />
          </span>
          <span className="text-xs text-stone-500 dark:text-stone-400 font-mono mt-1 block">
            50mm² cable
          </span>
        </div>
      </div>

      {/* 3-Phase SCADA Widget */}
      <div className="bg-stone-50 dark:bg-[#18181b] p-4 rounded-sm border border-stone-200 dark:border-stone-800 space-y-3 font-mono text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-bold text-stone-900 dark:text-white text-xs sm:text-sm">
            <Gauge className="w-4 h-4 text-stone-700 dark:text-stone-300" />
            3-Phase 4-Wire Feeder Balance
          </span>
          <span className="text-xs px-2.5 py-0.5 rounded-sm font-bold uppercase bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-200 border border-stone-300 dark:border-stone-700">
            PVUR: {threePhase.pvur_percent}% (Limit &le; 2.0%)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="bg-white dark:bg-[#121215] p-3 rounded-sm border border-stone-200 dark:border-stone-800 shadow-2xs">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-bold block">Phase A (L1)</span>
            <span className="text-sm sm:text-base font-bold text-stone-900 dark:text-white mt-1 block">{threePhase.phase_a_voltage_v} V</span>
          </div>
          <div className="bg-white dark:bg-[#121215] p-3 rounded-sm border border-stone-200 dark:border-stone-800 shadow-2xs">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-bold block">Phase B (L2)</span>
            <span className="text-sm sm:text-base font-bold text-stone-900 dark:text-white mt-1 block">{threePhase.phase_b_voltage_v} V</span>
          </div>
          <div className="bg-white dark:bg-[#121215] p-3 rounded-sm border border-stone-200 dark:border-stone-800 shadow-2xs">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-bold block">Phase C (L3)</span>
            <span className="text-sm sm:text-base font-bold text-stone-900 dark:text-white mt-1 block">{threePhase.phase_c_voltage_v} V</span>
          </div>
          <div className="bg-white dark:bg-[#121215] p-3 rounded-sm border border-stone-200 dark:border-stone-800 shadow-2xs">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-bold block">Neutral (I_N)</span>
            <span className="text-sm sm:text-base font-bold text-stone-900 dark:text-white mt-1 block">{threePhase.neutral_current_amps} A</span>
          </div>
        </div>
      </div>

      {/* Voltage Envelope Band */}
      <div className="bg-stone-50 dark:bg-[#18181b] p-5 rounded-sm border border-stone-200 dark:border-stone-800 font-mono text-xs sm:text-sm space-y-3">
        <div className="flex items-center justify-between text-stone-700 dark:text-stone-300">
          <span className="font-bold">Voltage Stability Envelope (230V ±6%)</span>
          <span className="text-stone-900 dark:text-white font-bold">
            {metrics.voltage_violations_count === 0 ? 'Within Safe Limits' : `${metrics.voltage_violations_count} Violations Active`}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-stone-500 dark:text-stone-400 font-bold shrink-0">{metrics.min_voltage_pu} pu</span>
          <div className="flex-1 bg-stone-200 dark:bg-stone-800 rounded-none h-2.5 relative overflow-hidden border border-stone-300 dark:border-stone-700">
            <div 
              className="absolute top-0 bottom-0 bg-stone-900 dark:bg-white rounded-none transition-all"
              style={{
                left: `${Math.max(5, (metrics.min_voltage_pu - 0.90) / 0.20 * 100)}%`,
                right: `${Math.max(5, 100 - (metrics.max_voltage_pu - 0.90) / 0.20 * 100)}%`,
              }}
            />
          </div>
          <span className="text-xs text-stone-500 dark:text-stone-400 font-bold shrink-0">{metrics.max_voltage_pu} pu</span>
        </div>
      </div>
    </div>
  );
};
