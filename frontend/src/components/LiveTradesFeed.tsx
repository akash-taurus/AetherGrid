import React, { useState } from 'react';
import type { Trade } from '../types';
import { Zap, ArrowRight, Maximize2, X, Download, Filter } from 'lucide-react';
import { WarmGlowBadge } from './ui/WarmGlowBadge';
import { TactileButton } from './ui/TactileButton';

interface LiveTradesFeedProps {
  trades: Trade[];
  selectedNodeId?: string;
  isCompactTicker?: boolean;
}

export const LiveTradesFeed: React.FC<LiveTradesFeedProps> = ({ 
  trades,
  selectedNodeId,
  isCompactTicker = false
}) => {
  const [showFullModal, setShowFullModal] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');

  const filteredTrades = trades.filter(t => 
    t.seller_node_name.toLowerCase().includes(filterQuery.toLowerCase()) ||
    t.buyer_node_name.toLowerCase().includes(filterQuery.toLowerCase()) ||
    t.id.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const exportCSV = () => {
    const headers = "Trade ID,Sim Time,Seller,Buyer,Quantity kWh,Clearing Price INR,Total Amount INR,DISCOM Wheeling Fee,Buyer Savings\n";
    const rows = trades.map(t => 
      `${t.id},${t.sim_time},"${t.seller_node_name}","${t.buyer_node_name}",${t.quantity_kwh},${t.clearing_price_inr_per_kwh},${t.total_amount_inr},${t.discom_wheeling_fee_inr},${t.buyer_savings_inr}`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AetherGrid_P2P_Trades_${Date.now()}.csv`;
    a.click();
  };

  // Compact Single-Line Ticker Mode
  if (isCompactTicker) {
    const latest = trades[0];
    return (
      <>
        <div className="bg-white dark:bg-[#121215] border border-stone-200 dark:border-stone-800 rounded-sm px-5 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm font-mono shadow-2xs transition-colors duration-200">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <span className="flex items-center gap-1.5 text-stone-900 dark:text-white font-bold shrink-0">
              <Zap className="w-4 h-4 fill-current text-stone-900 dark:text-white" /> Ticker:
            </span>
            {latest ? (
              <div className="flex items-center gap-2 truncate text-stone-700 dark:text-stone-300">
                <span className="text-stone-950 dark:text-white font-bold">{latest.seller_node_name}</span>
                <ArrowRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                <span className="text-stone-950 dark:text-white font-bold">{latest.buyer_node_name}</span>
                <span className="text-stone-900 dark:text-white font-bold">&bull; {latest.quantity_kwh} kWh @ ₹{latest.clearing_price_inr_per_kwh}/u</span>
                <span className="text-stone-500 dark:text-stone-400 font-medium hidden sm:inline">(Saved ₹{latest.buyer_savings_inr})</span>
              </div>
            ) : (
              <span className="text-stone-400 dark:text-stone-500">Waiting for first P2P clearing...</span>
            )}
          </div>

          <button
            onClick={() => setShowFullModal(true)}
            className="flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white font-bold transition-colors cursor-pointer shrink-0"
          >
            <span>History ({trades.length})</span>
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Modal for Full History */}
        {showFullModal && (
          <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#121215] border border-stone-200 dark:border-stone-800 rounded-sm max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl p-6 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
                <div>
                  <h3 className="text-xl font-black text-stone-900 dark:text-white">P2P Settlement Ledger</h3>
                  <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">All continuous double auction cleared trades</p>
                </div>
                <div className="flex items-center gap-2">
                  <TactileButton
                    onClick={exportCSV}
                    variant="secondary"
                    size="sm"
                    className="rounded-sm text-xs sm:text-sm font-bold"
                    icon={<Download className="w-4 h-4" />}
                  >
                    CSV
                  </TactileButton>
                  <button
                    onClick={() => setShowFullModal(false)}
                    className="p-1.5 rounded-sm text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="flex-1 overflow-y-auto font-mono text-xs sm:text-sm">
                <table className="w-full text-left">
                  <thead className="bg-stone-50 dark:bg-[#18181b] text-stone-500 dark:text-stone-400 sticky top-0 border-b border-stone-200 dark:border-stone-800 font-bold">
                    <tr>
                      <th className="p-3">Time</th>
                      <th className="p-3">Seller</th>
                      <th className="p-3">Buyer</th>
                      <th className="p-3 text-right">Energy</th>
                      <th className="p-3 text-right">Price</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                    {trades.map((t) => (
                      <tr key={t.id} className="hover:bg-stone-50 dark:hover:bg-stone-900/50">
                        <td className="p-3 text-stone-500 dark:text-stone-400">{t.sim_time}</td>
                        <td className="p-3 font-bold text-stone-900 dark:text-stone-100">{t.seller_node_name}</td>
                        <td className="p-3 font-bold text-stone-900 dark:text-stone-100">{t.buyer_node_name}</td>
                        <td className="p-3 text-right">{t.quantity_kwh.toFixed(1)} kWh</td>
                        <td className="p-3 text-right font-black text-stone-900 dark:text-white">₹{t.clearing_price_inr_per_kwh.toFixed(2)}</td>
                        <td className="p-3 text-right font-black text-stone-900 dark:text-white">₹{t.total_amount_inr.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // Full Card View (Used in Prosumer view)
  return (
    <div className="bouncy-card bg-white dark:bg-[#121215] border border-stone-200 dark:border-stone-800 rounded-sm p-6 shadow-2xs space-y-4 transition-colors duration-200">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-sm bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-900 dark:text-white">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-stone-900 dark:text-white">Continuous Match Trades</h3>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-medium">Real-time executed P2P contracts</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <TactileButton
            onClick={exportCSV}
            variant="secondary"
            size="sm"
            className="font-mono text-xs sm:text-sm font-bold rounded-sm"
            icon={<Download className="w-4 h-4" />}
          >
            Export CSV
          </TactileButton>
          <WarmGlowBadge size="sm" className="rounded-sm text-xs">
            {trades.length} Executed
          </WarmGlowBadge>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="relative">
        <Filter className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter by seller, buyer, or trade ID..."
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          className="w-full bg-stone-50 dark:bg-[#18181b] border border-stone-200 dark:border-stone-700 rounded-sm pl-9 pr-3.5 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100 font-mono placeholder:text-stone-400 focus:outline-none focus:border-stone-900 dark:focus:border-white"
        />
      </div>

      {/* Trades List */}
      <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1 font-mono text-xs sm:text-sm">
        {filteredTrades.length === 0 ? (
          <div className="text-center py-8 text-stone-400 dark:text-stone-500 text-xs italic">
            No trades match your query.
          </div>
        ) : (
          filteredTrades.map((trade) => {
            const isSeller = selectedNodeId && trade.seller_node_id === selectedNodeId;
            const isBuyer = selectedNodeId && trade.buyer_node_id === selectedNodeId;
            const isParticipant = isSeller || isBuyer;

            return (
              <div
                key={trade.id}
                className={`p-3.5 rounded-sm border transition-all duration-150 animate-in fade-in slide-in-from-top-1 ${
                  isParticipant
                    ? 'bg-stone-100 dark:bg-[#202024] border-stone-400 dark:border-stone-600 shadow-xs'
                    : 'bg-stone-50/70 dark:bg-[#18181b] border-stone-200 dark:border-stone-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-stone-400 dark:text-stone-500">{trade.sim_time}</span>
                    <span className="font-bold text-stone-950 dark:text-white">{trade.seller_node_name.split(' ')[0]}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
                    <span className="font-bold text-stone-950 dark:text-white">{trade.buyer_node_name.split(' ')[0]}</span>
                    {isParticipant && (
                      <span className="text-[10px] px-1.5 py-0.2 bg-stone-900 dark:bg-white text-white dark:text-stone-950 rounded-sm font-bold">
                        {isSeller ? 'SOLD' : 'BOUGHT'}
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-stone-900 dark:text-white text-xs sm:text-sm">
                    {trade.quantity_kwh.toFixed(1)} kWh @ ₹{trade.clearing_price_inr_per_kwh.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 pt-1.5 mt-1.5 border-t border-stone-200/60 dark:border-stone-800">
                  <span>Gross: ₹{trade.total_amount_inr.toFixed(2)}</span>
                  <span>Wheeling Fee: ₹{trade.discom_wheeling_fee_inr.toFixed(2)}</span>
                  <span className="font-bold text-stone-800 dark:text-stone-200">Buyer Saved: ₹{trade.buyer_savings_inr.toFixed(2)}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
