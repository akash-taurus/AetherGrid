import React, { useMemo } from 'react';
import type { NodeState, GridMetrics } from '../../types';
import { Zap, Sun, Battery, Building2 } from 'lucide-react';

interface AnimatedPowerGridFlowProps {
  nodes: NodeState[];
  gridMetrics: GridMetrics;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
}

export const AnimatedPowerGridFlow: React.FC<AnimatedPowerGridFlowProps> = ({
  nodes,
  gridMetrics,
  selectedNodeId,
  onSelectNode,
}) => {
  // Group nodes by feeder branch
  const branchA = useMemo(() => nodes.filter((n) => n.bus_index >= 1 && n.bus_index <= 5), [nodes]);
  const branchB = useMemo(() => nodes.filter((n) => n.bus_index >= 6 && n.bus_index <= 9), [nodes]);
  const branchC = useMemo(() => nodes.filter((n) => n.bus_index >= 10 && n.bus_index <= 12), [nodes]);

  const isReverseFlow = gridMetrics.reverse_power_flow;

  return (
    <div className="relative w-full overflow-hidden rounded-md border border-stone-800 bg-[#121215] p-5 font-mono shadow-xl">
      {/* Background Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.25) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Header Banner */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-sm bg-white text-stone-950 animate-pulse">
            <Zap className="w-4 h-4 fill-current" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-wider">
              Live Radial Feeder Power Flow Visualizer
            </h3>
            <span className="text-xs text-stone-400 font-sans">
              Real-time AC-OPF active power dispatch & electron streaming
            </span>
          </div>
        </div>

        {/* Live Legend */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping inline-block" />
            <span className="text-stone-300">Solar Feed-in</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block shadow-[0_0_8px_#34d399]" />
            <span className="text-stone-300">P2P Flow</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block shadow-[0_0_8px_#22d3ee]" />
            <span className="text-stone-300">Grid Import</span>
          </div>
        </div>
      </div>

      {/* Main Flow SVG & Node Tree */}
      <div className="relative z-10 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        
        {/* Left Substation Column */}
        <div className="lg:col-span-3 flex flex-col items-center justify-center p-4 rounded-sm bg-[#18181b] border border-stone-800 shadow-md">
          <div className="relative p-3 rounded-full bg-stone-900 border border-stone-700 shadow-inner">
            <Building2 className="w-8 h-8 text-stone-100" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500" />
            </span>
          </div>

          <span className="mt-2 text-xs font-bold uppercase text-white">11kV/415V Substation</span>
          <span className="text-[11px] text-stone-400">250 kVA Distribution DT</span>

          <div className="mt-3 w-full bg-[#121215] p-2.5 rounded-sm border border-stone-800 text-center space-y-1">
            <span className="text-[10px] text-stone-500 block uppercase">Substation Power</span>
            <span className={`text-sm font-black ${isReverseFlow ? 'text-amber-400' : 'text-cyan-400'}`}>
              {isReverseFlow ? `EXPORT ${gridMetrics.reverse_power_kw} kW` : `IMPORT ${gridMetrics.total_demand_kw} kW`}
            </span>
          </div>
        </div>

        {/* Right Branches Column (A, B, C) */}
        <div className="lg:col-span-9 space-y-3">
          
          {/* Branch A */}
          <div className="p-3 rounded-sm bg-[#151518] border border-stone-800/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span className="font-bold text-stone-200">Branch A (Bus #1 to #5) &bull; Residential & EV</span>
              <span className="text-[11px] text-stone-500">50mm² ABC Conductor</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {branchA.map((node) => {
                const isSelected = node.id === selectedNodeId;
                const isSurplus = node.net_power_kw > 0.05;
                const hasBattery = node.battery_capacity_kwh > 0;

                return (
                  <button
                    key={node.id}
                    onClick={() => onSelectNode(node.id)}
                    className={`relative p-2.5 rounded-sm text-left transition-all duration-75 active:scale-95 cursor-pointer border ${
                      isSelected
                        ? 'bg-white text-stone-950 border-white shadow-md scale-[1.02]'
                        : 'bg-[#1c1c20] text-stone-200 border-stone-700/70 hover:border-stone-500 hover:bg-[#242429]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold">#{node.bus_index}</span>
                      <div className="flex items-center gap-1">
                        {node.solar_capacity_kw > 0 && <Sun className={`w-3 h-3 ${isSelected ? 'text-amber-600' : 'text-amber-400'}`} />}
                        {hasBattery && <Battery className={`w-3 h-3 ${isSelected ? 'text-emerald-700' : 'text-emerald-400'}`} />}
                      </div>
                    </div>

                    <span className="font-bold text-xs truncate block mt-1">{node.name.split(' ')[0]}</span>
                    
                    <span className={`text-[11px] font-black block mt-0.5 ${
                      isSelected 
                        ? 'text-stone-950' 
                        : isSurplus 
                        ? 'text-amber-400' 
                        : 'text-stone-300'
                    }`}>
                      {isSurplus ? `+${node.net_power_kw}` : node.net_power_kw} kW
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Branch B */}
          <div className="p-3 rounded-sm bg-[#151518] border border-stone-800/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span className="font-bold text-stone-200">Branch B (Bus #6 to #9) &bull; Mixed Commercial</span>
              <span className="text-[11px] text-stone-500">50mm² ABC Conductor</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {branchB.map((node) => {
                const isSelected = node.id === selectedNodeId;
                const isSurplus = node.net_power_kw > 0.05;
                const hasBattery = node.battery_capacity_kwh > 0;

                return (
                  <button
                    key={node.id}
                    onClick={() => onSelectNode(node.id)}
                    className={`relative p-2.5 rounded-sm text-left transition-all duration-75 active:scale-95 cursor-pointer border ${
                      isSelected
                        ? 'bg-white text-stone-950 border-white shadow-md scale-[1.02]'
                        : 'bg-[#1c1c20] text-stone-200 border-stone-700/70 hover:border-stone-500 hover:bg-[#242429]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold">#{node.bus_index}</span>
                      <div className="flex items-center gap-1">
                        {node.solar_capacity_kw > 0 && <Sun className={`w-3 h-3 ${isSelected ? 'text-amber-600' : 'text-amber-400'}`} />}
                        {hasBattery && <Battery className={`w-3 h-3 ${isSelected ? 'text-emerald-700' : 'text-emerald-400'}`} />}
                      </div>
                    </div>

                    <span className="font-bold text-xs truncate block mt-1">{node.name.split(' ')[0]}</span>
                    
                    <span className={`text-[11px] font-black block mt-0.5 ${
                      isSelected 
                        ? 'text-stone-950' 
                        : isSurplus 
                        ? 'text-amber-400' 
                        : 'text-stone-300'
                    }`}>
                      {isSurplus ? `+${node.net_power_kw}` : node.net_power_kw} kW
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Branch C */}
          <div className="p-3 rounded-sm bg-[#151518] border border-stone-800/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span className="font-bold text-stone-200">Branch C (Bus #10 to #12) &bull; Institutional & Community BESS Hub</span>
              <span className="text-[11px] text-stone-500">50mm² ABC Conductor</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {branchC.map((node) => {
                const isSelected = node.id === selectedNodeId;
                const isSurplus = node.net_power_kw > 0.05;
                const hasBattery = node.battery_capacity_kwh > 0;

                return (
                  <button
                    key={node.id}
                    onClick={() => onSelectNode(node.id)}
                    className={`relative p-2.5 rounded-sm text-left transition-all duration-75 active:scale-95 cursor-pointer border ${
                      isSelected
                        ? 'bg-white text-stone-950 border-white shadow-md scale-[1.02]'
                        : 'bg-[#1c1c20] text-stone-200 border-stone-700/70 hover:border-stone-500 hover:bg-[#242429]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold">#{node.bus_index}</span>
                      <div className="flex items-center gap-1">
                        {node.solar_capacity_kw > 0 && <Sun className={`w-3 h-3 ${isSelected ? 'text-amber-600' : 'text-amber-400'}`} />}
                        {hasBattery && <Battery className={`w-3 h-3 ${isSelected ? 'text-emerald-700' : 'text-emerald-400'}`} />}
                      </div>
                    </div>

                    <span className="font-bold text-xs truncate block mt-1">{node.name.split(' ')[0]}</span>
                    
                    <span className={`text-[11px] font-black block mt-0.5 ${
                      isSelected 
                        ? 'text-stone-950' 
                        : isSurplus 
                        ? 'text-amber-400' 
                        : 'text-stone-300'
                    }`}>
                      {isSurplus ? `+${node.net_power_kw}` : node.net_power_kw} kW
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
