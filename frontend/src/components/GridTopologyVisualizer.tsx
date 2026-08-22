import React, { useState } from 'react';
import type { 
  NodeState, 
  GridMetrics, 
  NodeType 
} from '../types';
import { 
  Sun, 
  Battery, 
  Zap, 
  ArrowUpRight, 
  ArrowDownLeft,
  Building2,
  Car,
  Home,
  Layers,
  ArrowRight
} from 'lucide-react';
import { WarmGlowBadge } from './ui/WarmGlowBadge';
import { TactileButton } from './ui/TactileButton';
import { LiquidWaveFill } from './ui/LiquidWaveFill';
import { WatermelonTabs } from './ui/WatermelonTabs';
import { AnimatedPowerGridFlow } from './ui/AnimatedPowerGridFlow';

interface GridTopologyVisualizerProps {
  nodes: NodeState[];
  gridMetrics: GridMetrics;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  onJumpToProsumer?: (nodeId: string) => void;
}

export const GridTopologyVisualizer: React.FC<GridTopologyVisualizerProps> = ({
  nodes,
  gridMetrics,
  selectedNodeId,
  onSelectNode,
  onJumpToProsumer,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'branchA' | 'branchB' | 'branchC'>('all');

  const getNodeIcon = (type: NodeType) => {
    switch (type) {
      case 'prosumer':
        return <Sun className="w-4 h-4 text-stone-900 dark:text-amber-400" />;
      case 'consumer':
        return <Home className="w-4 h-4 text-stone-700 dark:text-stone-300" />;
      case 'commercial':
        return <Building2 className="w-4 h-4 text-stone-700 dark:text-stone-300" />;
      case 'ev_charger':
        return <Car className="w-4 h-4 text-stone-700 dark:text-stone-300" />;
      case 'community_battery':
        return <Layers className="w-4 h-4 text-stone-700 dark:text-stone-300" />;
    }
  };

  const getVoltageBadge = (_status: NodeState['voltage_status'], v_volts: number, v_pu: number) => {
    return (
      <span className="px-2.5 py-0.5 rounded-sm text-xs font-mono font-bold bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border border-stone-300 dark:border-stone-700">
        {v_volts}V ({v_pu} pu)
      </span>
    );
  };

  const branchA = nodes.filter((n) => n.bus_index >= 1 && n.bus_index <= 5);
  const branchB = nodes.filter((n) => n.bus_index >= 6 && n.bus_index <= 9);
  const branchC = nodes.filter((n) => n.bus_index >= 10 && n.bus_index <= 12);

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || nodes[0];

  return (
    <div className="bouncy-card bg-white dark:bg-[#121215] border border-stone-200 dark:border-stone-800 rounded-md p-6 sm:p-7 space-y-6 transition-colors duration-200">
      {/* Header & 250 kVA Transformer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-black text-stone-900 dark:text-white tracking-tight">415V Low-Voltage Feeder Digital Twin</h2>
            <WarmGlowBadge size="sm" className="rounded-sm text-xs">
              AC-OPF Physics
            </WarmGlowBadge>
          </div>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1 font-medium">
            Radial feeder topology &bull; 12 IoT Smart Nodes &bull; AC-OPF Voltage Stability
          </p>
        </div>

        {/* Transformer Load Card */}
        <div className="flex items-center gap-4 bg-stone-50 dark:bg-[#18181b] px-4 py-2.5 rounded-sm border border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-sm bg-stone-900 dark:bg-white text-white dark:text-stone-950">
              <Zap className="w-4 h-4 fill-current" />
            </div>
            <div>
              <span className="text-xs text-stone-500 dark:text-stone-400 block font-bold">11kV/415V DT (250 kVA)</span>
              <div className="flex items-baseline gap-1.5 font-mono">
                <span className="text-sm font-bold text-stone-900 dark:text-white">{gridMetrics.transformer_load_kva} kVA</span>
                <span className="text-xs text-stone-500 dark:text-stone-400 font-bold">
                  ({gridMetrics.transformer_load_percent}%)
                </span>
              </div>
              <div className="w-32 mt-1">
                <LiquidWaveFill percentage={gridMetrics.transformer_load_percent} height="h-2" />
              </div>
            </div>
          </div>

          <div className="h-8 w-px bg-stone-200 dark:bg-stone-700" />

          {/* Substation Flow */}
          <div>
            <span className="text-xs text-stone-500 dark:text-stone-400 block font-bold">Substation Flow</span>
            {gridMetrics.reverse_power_flow ? (
              <div className="flex items-center gap-1 text-stone-900 dark:text-white font-mono text-xs sm:text-sm font-bold">
                <ArrowUpRight className="w-4 h-4" />
                <span>EXPORT {gridMetrics.reverse_power_kw} kW</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-stone-900 dark:text-white font-mono text-xs sm:text-sm font-bold">
                <ArrowDownLeft className="w-4 h-4" />
                <span>IMPORT {gridMetrics.total_demand_kw} kW</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Animated Live Radial Feeder Power Flow Visualizer */}
      <AnimatedPowerGridFlow
        nodes={nodes}
        gridMetrics={gridMetrics}
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
      />

      {/* Branch Selector Animated Tabs */}
      <div className="border-b border-stone-200 dark:border-stone-800 pb-3">
        <WatermelonTabs
          tabs={[
            { id: 'all', label: 'All 12 Buses' },
            { id: 'branchA', label: 'Branch A (1-5)' },
            { id: 'branchB', label: 'Branch B (6-9)' },
            { id: 'branchC', label: 'Branch C (10-12)' },
          ]}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as 'all' | 'branchA' | 'branchB' | 'branchC')}
          variant="fluid"
          size="sm"
        />
      </div>

      {/* Interactive Topology Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {(activeTab === 'all' 
          ? nodes 
          : activeTab === 'branchA' 
          ? branchA 
          : activeTab === 'branchB' 
          ? branchB 
          : branchC
        ).map((node) => {
          const isSelected = node.id === selectedNodeId;
          const isSurplus = node.net_power_kw > 0.05;

          return (
            <div
              key={node.id}
              onClick={() => onSelectNode(node.id)}
              className={`p-4 rounded-sm border text-xs sm:text-sm cursor-pointer transition-all bouncy-card ${
                isSelected
                  ? 'border-stone-900 dark:border-white bg-stone-50/90 dark:bg-[#202024] shadow-xs scale-[1.02]'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-[#18181b] hover:border-stone-400 dark:hover:border-stone-600'
              }`}
            >
              {/* Node Title & Bus Index */}
              <div className="flex items-center justify-between pb-2 border-b border-stone-100 dark:border-stone-800">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-sm bg-stone-100 dark:bg-stone-800">
                    {getNodeIcon(node.type)}
                  </div>
                  <span className="font-bold text-stone-950 dark:text-white truncate max-w-[120px]">{node.name}</span>
                </div>
                <span className="text-xs font-mono font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 px-1.5 py-0.5 rounded-sm">
                  #{node.bus_index}
                </span>
              </div>

              {/* Power Metrics */}
              <div className="pt-2 space-y-1.5 font-mono">
                <div className="flex justify-between items-center text-stone-600 dark:text-stone-400">
                  <span>Net Flow:</span>
                  <span className="font-bold text-stone-900 dark:text-white">
                    {isSurplus ? `+${node.net_power_kw}` : node.net_power_kw} kW
                  </span>
                </div>

                <div className="flex justify-between items-center text-stone-600 dark:text-stone-400">
                  <span>Voltage:</span>
                  <span className="text-stone-900 dark:text-white font-bold">{node.voltage_volts}V</span>
                </div>

                {node.battery_capacity_kwh > 0 && (
                  <div className="flex justify-between items-center text-stone-600 dark:text-stone-400">
                    <span className="flex items-center gap-1"><Battery className="w-3.5 h-3.5" /> SOC:</span>
                    <span className="text-stone-900 dark:text-white font-bold">{node.battery_soc_percent}%</span>
                  </div>
                )}
              </div>

              {/* Badges Footer */}
              <div className="pt-2 mt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
                {getVoltageBadge(node.voltage_status, node.voltage_volts, node.voltage_pu)}
                {isSelected && (
                  <span className="text-xs font-bold text-stone-900 dark:text-white flex items-center gap-0.5">
                    Selected
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Node SCADA Detail Banner */}
      {selectedNode && (
        <div className="p-4 rounded-sm bg-stone-50 dark:bg-[#18181b] border border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-sm bg-stone-900 dark:bg-white text-white dark:text-stone-950">
              {getNodeIcon(selectedNode.type)}
            </div>
            <div>
              <span className="text-xs text-stone-500 dark:text-stone-400 font-bold block">Inspecting Bus #{selectedNode.bus_index}</span>
              <h4 className="text-base font-black text-stone-950 dark:text-white">{selectedNode.name} &bull; {selectedNode.distance_meters}m from Substation</h4>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <TactileButton
              onClick={() => onJumpToProsumer?.(selectedNode.id)}
              variant="primary"
              size="sm"
              className="text-xs sm:text-sm font-bold rounded-sm"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Open in Citizen Market
            </TactileButton>
          </div>
        </div>
      )}
    </div>
  );
};
