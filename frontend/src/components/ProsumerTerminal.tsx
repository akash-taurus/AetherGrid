import React, { useState } from 'react';
import type { 
  NodeState, 
  OrderType 
} from '../types';
import { 
  Sun, 
  Battery, 
  Wallet, 
  TrendingUp, 
  Bot, 
  Zap, 
  CheckCircle2, 
  PlusCircle, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  LineChart,
  Home
} from 'lucide-react';
import { simClient } from '../services/api';
import { AIForecastChart } from './AIForecastChart';
import { WarmGlowBadge } from './ui/WarmGlowBadge';
import { TactileButton } from './ui/TactileButton';
import { GlassDropdown } from './ui/GlassDropdown';
import { LiquidWaveFill } from './ui/LiquidWaveFill';
import { NumberTicker } from './ui/NumberTicker';

interface ProsumerTerminalProps {
  nodes: NodeState[];
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
}

export const ProsumerTerminal: React.FC<ProsumerTerminalProps> = ({
  nodes,
  selectedNodeId,
  onSelectNode,
}) => {
  const node = nodes.find((n) => n.id === selectedNodeId) || nodes[0];
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [showForecast, setShowForecast] = useState(false);
  const [orderType, setOrderType] = useState<OrderType>('ask');
  const [quantityKwh, setQuantityKwh] = useState<string>('2.5');
  const [priceInr, setPriceInr] = useState<string>('4.50');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!node) return null;

  const nodeOptions = nodes.map((n) => ({
    value: n.id,
    label: `${n.name} (Bus #${n.bus_index})`,
    sublabel: `${n.solar_capacity_kw ? `${n.solar_capacity_kw} kW Solar` : 'Consumer'} • ${n.distance_meters}m`,
    icon: <Home className="w-4 h-4 text-stone-700 dark:text-stone-300" />
  }));

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(quantityKwh);
    const prc = parseFloat(priceInr);

    if (isNaN(qty) || qty <= 0 || isNaN(prc) || prc <= 0) {
      setStatusMessage('Please enter valid quantity and price.');
      return;
    }

    setIsSubmitting(true);
    try {
      await simClient.placeOrder({
        node_id: node.id,
        order_type: orderType,
        quantity_kwh: qty,
        price_inr_per_kwh: prc,
      });
      setStatusMessage(`Order placed: ${orderType.toUpperCase()} ${qty} kWh @ ₹${prc}/kWh`);
      setTimeout(() => {
        setStatusMessage(null);
        setShowOrderForm(false);
      }, 3500);
    } catch {
      setStatusMessage('Failed to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSurplus = node.net_power_kw > 0.05;
  const isDeficit = node.net_power_kw < -0.05;

  return (
    <div className="bouncy-card bg-white dark:bg-[#121215] border border-stone-200 dark:border-stone-800 rounded-md p-6 sm:p-8 space-y-6 transition-colors duration-200">
      {/* Terminal Header & Node Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl sm:text-3xl font-black text-stone-950 dark:text-white tracking-tight">
              Citizen Prosumer Terminal
            </h2>
            <WarmGlowBadge size="sm" className="rounded-sm text-xs font-mono">
              Bus #{node.bus_index}
            </WarmGlowBadge>
          </div>
          <p className="text-sm text-stone-500 dark:text-stone-400 font-medium mt-1">
            Rooftop solar generation, battery storage & peer-to-peer energy trading
          </p>
          <div className="mt-3">
            <GlassDropdown
              options={nodeOptions}
              value={node.id}
              onChange={onSelectNode}
              size="md"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* 24h Forecast Toggle */}
          <TactileButton
            onClick={() => setShowForecast(!showForecast)}
            variant={showForecast ? 'primary' : 'secondary'}
            size="sm"
            className="text-xs sm:text-sm font-bold rounded-sm"
            icon={<LineChart className="w-4 h-4" />}
          >
            <span>24h Forecast</span>
          </TactileButton>

          {/* AI Trading Agent Switch */}
          <button
            onClick={() => simClient.toggleNodeAuto(node.id)}
            className={`px-3.5 py-2 rounded-sm text-xs sm:text-sm font-bold flex items-center gap-2 border transition-all cursor-pointer bouncy-button ${
              node.auto_trade_enabled
                ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 border-stone-900 dark:border-white shadow-2xs'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700 hover:bg-stone-200 dark:hover:bg-stone-700'
            }`}
          >
            <Bot className={`w-4 h-4 ${node.auto_trade_enabled ? 'text-white dark:text-stone-950' : 'text-stone-400'}`} />
            <span>Auto-Trader: {node.auto_trade_enabled ? 'On' : 'Off'}</span>
          </button>
        </div>
      </div>

      {/* AI Forecast Chart View (Collapsible) */}
      {showForecast && (
        <AIForecastChart
          nodeId={node.id}
          nodeName={node.name}
          solarCapacityKw={node.solar_capacity_kw || 5.0}
        />
      )}

      {/* AI Agent Status Banner */}
      {node.auto_trade_enabled && (
        <div className="p-3.5 rounded-sm bg-stone-100 dark:bg-[#18181b] border border-stone-300 dark:border-stone-700 flex items-center justify-between text-xs sm:text-sm text-stone-900 dark:text-stone-100 font-medium shadow-2xs">
          <span className="flex items-center gap-2 truncate font-bold">
            <Sparkles className="w-4 h-4 text-stone-900 dark:text-white shrink-0" />
            <span className="truncate">
              {isSurplus 
                ? `Autonomous Agent: Posting surplus ${node.net_power_kw} kW to order book` 
                : isDeficit 
                ? `Autonomous Agent: Bidding for ${Math.abs(node.net_power_kw)} kW clean solar`
                : `Autonomous Agent: Standby, optimal balance achieved`}
            </span>
          </span>
          <span className="font-mono text-stone-800 dark:text-stone-200 shrink-0 font-bold ml-2">₹{node.target_sell_min_price}-₹{node.target_buy_max_price}/kWh</span>
        </div>
      )}

      {/* Real-time Balances & Financials with NumberTicker */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-stone-50 dark:bg-[#18181b] hover:bg-white dark:hover:bg-[#202024] p-3.5 rounded-sm border border-stone-200 dark:border-stone-800 transition-all hover:shadow-2xs">
          <span className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5 font-bold">
            <Wallet className="w-3.5 h-3.5 text-stone-700 dark:text-stone-300" /> INR Wallet
          </span>
          <span className="text-lg sm:text-xl font-bold text-stone-950 dark:text-white font-mono mt-1 block">
            <NumberTicker value={node.inr_balance} prefix="₹" decimalPlaces={2} />
          </span>
        </div>

        <div className="bg-stone-50 dark:bg-[#18181b] hover:bg-white dark:hover:bg-[#202024] p-3.5 rounded-sm border border-stone-200 dark:border-stone-800 transition-all hover:shadow-2xs">
          <span className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5 font-bold">
            <Zap className="w-3.5 h-3.5 text-stone-700 dark:text-stone-300" /> Energy Tokens
          </span>
          <span className="text-lg sm:text-xl font-bold text-stone-950 dark:text-white font-mono mt-1 block">
            <NumberTicker value={node.energy_tokens} decimalPlaces={1} suffix=" kWh" />
          </span>
        </div>

        <div className="bg-stone-50 dark:bg-[#18181b] hover:bg-white dark:hover:bg-[#202024] p-3.5 rounded-sm border border-stone-200 dark:border-stone-800 transition-all hover:shadow-2xs">
          <span className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5 font-bold">
            <TrendingUp className="w-3.5 h-3.5 text-stone-700 dark:text-stone-300" /> Savings vs Grid
          </span>
          <span className="text-lg sm:text-xl font-bold text-stone-950 dark:text-white font-mono mt-1 block">
            <NumberTicker value={node.savings_vs_discom_inr} prefix="₹" decimalPlaces={2} />
          </span>
        </div>

        <div className="bg-stone-50 dark:bg-[#18181b] hover:bg-white dark:hover:bg-[#202024] p-3.5 rounded-sm border border-stone-200 dark:border-stone-800 transition-all hover:shadow-2xs">
          <span className="text-xs text-stone-500 dark:text-stone-400 font-bold block">P2P Traded Vol</span>
          <span className="text-lg sm:text-xl font-bold text-stone-950 dark:text-white font-mono mt-1 block">
            <NumberTicker value={node.total_energy_sold_kwh + node.total_energy_bought_kwh} decimalPlaces={1} suffix=" kWh" />
          </span>
        </div>
      </div>

      {/* Live Power Telemetry */}
      <div className="bg-stone-50 dark:bg-[#18181b] p-4 rounded-sm border border-stone-200 dark:border-stone-800 space-y-3.5">
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-stone-700 dark:text-stone-300">
          <span>Instantaneous Power Flow</span>
          <span className="font-mono text-stone-900 dark:text-stone-100 font-semibold text-xs sm:text-sm">{node.voltage_volts}V ({node.voltage_pu} pu)</span>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center font-mono">
          <div className="bg-white dark:bg-[#121215] p-3 rounded-sm border border-stone-200 dark:border-stone-800 shadow-2xs">
            <span className="text-xs text-stone-500 dark:text-stone-400 flex items-center justify-center gap-1.5 font-bold">
              <Sun className="w-3.5 h-3.5 text-stone-700 dark:text-stone-300" /> Solar ({node.solar_capacity_kw} kWp)
            </span>
            <span className="text-base font-bold text-stone-950 dark:text-white mt-1 block">
              <NumberTicker value={node.current_solar_kw} decimalPlaces={2} suffix=" kW" />
            </span>
          </div>

          <div className="bg-white dark:bg-[#121215] p-3 rounded-sm border border-stone-200 dark:border-stone-800 shadow-2xs">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-bold block">Current Load</span>
            <span className="text-base font-bold text-stone-950 dark:text-white mt-1 block">
              <NumberTicker value={node.current_load_kw} decimalPlaces={2} suffix=" kW" />
            </span>
          </div>

          <div className="bg-white dark:bg-[#121215] p-3 rounded-sm border border-stone-200 dark:border-stone-800 shadow-2xs">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-bold block">Net Balance</span>
            <span className="text-base font-bold text-stone-950 dark:text-white mt-1 block">
              {isSurplus ? `+${node.net_power_kw}` : node.net_power_kw} kW
            </span>
          </div>
        </div>

        {/* Battery Status Bar */}
        {node.battery_capacity_kwh > 0 && (
          <div className="bg-white dark:bg-[#121215] p-4 rounded-sm border border-stone-200 dark:border-stone-800 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <Battery className="w-4 h-4 text-stone-700 dark:text-stone-300" />
                <span className="text-stone-900 dark:text-stone-100 font-bold">BESS Storage ({node.battery_capacity_kwh} kWh)</span>
              </div>
              <div className="flex items-center gap-3.5 font-mono">
                <span className="text-stone-500 dark:text-stone-400">Rate: {node.battery_power_kw} kW</span>
                <span className="font-bold text-stone-900 dark:text-stone-100">{node.battery_soc_percent}% SOC</span>
              </div>
            </div>
            <LiquidWaveFill percentage={node.battery_soc_percent} height="h-2" />
          </div>
        )}
      </div>

      {/* Collapsible Manual Order Placement */}
      <div className="bg-white dark:bg-[#121215] rounded-sm border border-stone-200 dark:border-stone-800 overflow-hidden shadow-2xs">
        <button
          type="button"
          onClick={() => setShowOrderForm(!showOrderForm)}
          className="w-full p-4 flex items-center justify-between text-xs sm:text-sm font-bold text-stone-900 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-900/50 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-stone-700 dark:text-stone-300" />
            Manual Order Placement
          </span>
          <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 font-medium">
            <span>{showOrderForm ? 'Hide Form' : 'Place Custom Bid / Ask'}</span>
            {showOrderForm ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showOrderForm && (
          <form onSubmit={handlePlaceOrder} className="p-5 border-t border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/30 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 font-bold">Order Side:</span>
              <div className="flex bg-stone-200/70 dark:bg-stone-800 p-0.5 rounded-sm border border-stone-300 dark:border-stone-700">
                <button
                  type="button"
                  onClick={() => setOrderType('ask')}
                  className={`px-3.5 py-1.5 rounded-sm text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    orderType === 'ask'
                      ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-2xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  Sell (Ask)
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType('bid')}
                  className={`px-3.5 py-1.5 rounded-sm text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    orderType === 'bid'
                      ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-2xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  Buy (Bid)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 font-bold block mb-1.5">Quantity (kWh)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={quantityKwh}
                  onChange={(e) => setQuantityKwh(e.target.value)}
                  className="w-full bg-white dark:bg-[#18181b] border border-stone-300 dark:border-stone-700 rounded-sm px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 font-mono focus:outline-none focus:border-stone-900 dark:focus:border-white"
                  placeholder="2.5"
                />
              </div>
              <div>
                <label className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 font-bold block mb-1.5">Limit Price (₹/kWh)</label>
                <input
                  type="number"
                  step="0.05"
                  min="1.0"
                  max="8.0"
                  value={priceInr}
                  onChange={(e) => setPriceInr(e.target.value)}
                  className="w-full bg-white dark:bg-[#18181b] border border-stone-300 dark:border-stone-700 rounded-sm px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 font-mono focus:outline-none focus:border-stone-900 dark:focus:border-white"
                  placeholder="4.50"
                />
              </div>
            </div>

            <TactileButton
              type="submit"
              disabled={isSubmitting}
              variant="primary"
              size="md"
              className="w-full text-sm font-bold py-2.5 rounded-sm"
            >
              {isSubmitting ? 'Validating...' : `Submit ${orderType.toUpperCase()} Order`}
            </TactileButton>

            {statusMessage && (
              <div className="p-3 rounded-sm bg-stone-100 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-xs sm:text-sm text-stone-900 dark:text-stone-100 font-mono text-center flex items-center justify-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-stone-900 dark:text-white" />
                {statusMessage}
              </div>
            )}
          </form>
        )}
      </div>

      {/* Tariff Comparison Benchmark */}
      <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-mono">
        <span>Grid Rate: <strong className="text-stone-900 dark:text-white font-bold">₹8.00</strong></span>
        <span>Feed-in Tariff: <strong className="text-stone-900 dark:text-white font-bold">₹2.25</strong></span>
        <span>Wheeling Toll: <strong className="text-stone-900 dark:text-white font-bold">₹0.75</strong></span>
      </div>
    </div>
  );
};
