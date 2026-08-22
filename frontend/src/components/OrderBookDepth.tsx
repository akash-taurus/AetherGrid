import React, { useState } from 'react';
import type { Order } from '../types';
import { Layers, ArrowDown, ArrowUp, Pause, Play, X } from 'lucide-react';
import { simClient } from '../services/api';

interface OrderBookDepthProps {
  bids: Order[];
  asks: Order[];
  selectedNodeId?: string;
}

export const OrderBookDepth: React.FC<OrderBookDepthProps> = ({ 
  bids, 
  asks,
  selectedNodeId 
}) => {
  const [isFrozen, setIsFrozen] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const highestBid = bids.length > 0 ? bids[0].price_inr_per_kwh : 0;
  const lowestAsk = asks.length > 0 ? asks[0].price_inr_per_kwh : 0;
  const spread = highestBid && lowestAsk ? Math.max(0, lowestAsk - highestBid) : 0;

  const displayAsks = showAll ? asks : asks.slice(0, 8);
  const displayBids = showAll ? bids : bids.slice(0, 8);

  const maxAskQty = Math.max(...asks.map(a => a.remaining_kwh), 5.0);
  const maxBidQty = Math.max(...bids.map(b => b.remaining_kwh), 5.0);

  const handleCancel = async (orderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await simClient.cancelOrder(orderId);
    } catch (err) {
      console.error('Failed to cancel order:', err);
    }
  };

  return (
    <div className="bouncy-card bg-white dark:bg-[#121215] border border-stone-200 dark:border-stone-800 rounded-md p-6 shadow-2xs space-y-4 transition-colors duration-200">
      {/* Header with Spread & Freeze controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-sm bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-900 dark:text-white">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-stone-900 dark:text-white">Order Book Depth</h3>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-medium">Continuous double auction market</p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs sm:text-sm">
          <span className="bg-stone-100 dark:bg-[#18181b] px-3 py-1 rounded-sm text-stone-800 dark:text-stone-200 font-medium border border-stone-200 dark:border-stone-700">
            Spread: <strong className="text-stone-900 dark:text-white font-bold">₹{spread.toFixed(2)}</strong>
          </span>

          <button
            onClick={() => setIsFrozen(!isFrozen)}
            className={`px-3 py-1 rounded-sm flex items-center gap-1.5 border transition-colors cursor-pointer ${
              isFrozen
                ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 border-stone-900 dark:border-white font-bold'
                : 'bg-stone-50 dark:bg-[#18181b] text-stone-600 dark:text-stone-300 border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-[#27272a]'
            }`}
            title={isFrozen ? 'Resume live updates' : 'Freeze order book'}
          >
            {isFrozen ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isFrozen ? 'Frozen' : 'Live'}</span>
          </button>
        </div>
      </div>

      {/* Asks (Sell Orders) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs sm:text-sm text-stone-600 dark:text-stone-400 px-2 py-1 font-bold">
          <span className="flex items-center gap-1.5">
            <ArrowUp className="w-4 h-4" /> Asks (Sell)
          </span>
          <span className="font-mono">Qty (kWh) &bull; Price</span>
        </div>

        <div className="space-y-1 max-h-44 overflow-y-auto font-mono text-xs sm:text-sm pr-1">
          {displayAsks.length === 0 ? (
            <div className="text-center py-4 text-stone-400 dark:text-stone-500 italic text-xs">
              No active ask orders
            </div>
          ) : (
            displayAsks.map((ask) => {
              const isOwner = selectedNodeId && ask.node_id === selectedNodeId;
              const depthPercent = Math.min(100, (ask.remaining_kwh / maxAskQty) * 100);

              return (
                <div
                  key={ask.id}
                  className={`relative p-2.5 rounded-sm border flex items-center justify-between overflow-hidden transition-all ${
                    isOwner 
                      ? 'bg-stone-100 dark:bg-[#202024] border-stone-400 dark:border-stone-600 font-bold' 
                      : 'bg-stone-50/70 dark:bg-[#18181b] border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200'
                  }`}
                >
                  {/* Depth Fill Bar */}
                  <div
                    className="absolute top-0 bottom-0 right-0 bg-stone-200/60 dark:bg-stone-700/40 pointer-events-none transition-all"
                    style={{ width: `${depthPercent}%` }}
                  />

                  <div className="relative z-10 flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-sm bg-stone-200 dark:bg-stone-800 font-bold">
                      {ask.node_name.split(' ')[0]}
                    </span>
                    <span className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">{ask.remaining_kwh.toFixed(1)} kWh</span>
                    {isOwner && (
                      <span className="text-[10px] px-1.5 py-0.2 bg-stone-900 dark:bg-white text-white dark:text-stone-950 rounded-sm font-bold">
                        YOU
                      </span>
                    )}
                  </div>

                  <div className="relative z-10 flex items-center gap-2">
                    <span className="font-bold text-stone-900 dark:text-white text-xs sm:text-sm">
                      ₹{ask.price_inr_per_kwh.toFixed(2)}
                    </span>
                    {isOwner && (
                      <button
                        onClick={(e) => handleCancel(ask.id, e)}
                        className="text-stone-400 hover:text-stone-900 dark:hover:text-white p-1 rounded-sm transition-colors cursor-pointer"
                        title="Cancel Order"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Mid Market Price Divider */}
      <div className="py-2 px-3.5 rounded-sm bg-stone-100 dark:bg-[#18181b] border border-stone-200 dark:border-stone-800 flex items-center justify-between font-mono text-xs sm:text-sm">
        <span className="text-stone-500 dark:text-stone-400 font-bold">Market Midpoint</span>
        <span className="text-stone-950 dark:text-white font-bold text-xs sm:text-sm">
          ₹{highestBid && lowestAsk ? ((highestBid + lowestAsk) / 2).toFixed(2) : (lowestAsk || highestBid || 4.50).toFixed(2)}/kWh
        </span>
      </div>

      {/* Bids (Buy Orders) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs sm:text-sm text-stone-600 dark:text-stone-400 px-2 py-1 font-bold">
          <span className="flex items-center gap-1.5">
            <ArrowDown className="w-4 h-4" /> Bids (Buy)
          </span>
          <span className="font-mono">Qty (kWh) &bull; Price</span>
        </div>

        <div className="space-y-1 max-h-44 overflow-y-auto font-mono text-xs sm:text-sm pr-1">
          {displayBids.length === 0 ? (
            <div className="text-center py-4 text-stone-400 dark:text-stone-500 italic text-xs">
              No active bid orders
            </div>
          ) : (
            displayBids.map((bid) => {
              const isOwner = selectedNodeId && bid.node_id === selectedNodeId;
              const depthPercent = Math.min(100, (bid.remaining_kwh / maxBidQty) * 100);

              return (
                <div
                  key={bid.id}
                  className={`relative p-2.5 rounded-sm border flex items-center justify-between overflow-hidden transition-all ${
                    isOwner 
                      ? 'bg-stone-100 dark:bg-[#202024] border-stone-400 dark:border-stone-600 font-bold' 
                      : 'bg-stone-50/70 dark:bg-[#18181b] border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200'
                  }`}
                >
                  {/* Depth Fill Bar */}
                  <div
                    className="absolute top-0 bottom-0 left-0 bg-stone-200/60 dark:bg-stone-700/40 pointer-events-none transition-all"
                    style={{ width: `${depthPercent}%` }}
                  />

                  <div className="relative z-10 flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-sm bg-stone-200 dark:bg-stone-800 font-bold">
                      {bid.node_name.split(' ')[0]}
                    </span>
                    <span className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">{bid.remaining_kwh.toFixed(1)} kWh</span>
                    {isOwner && (
                      <span className="text-[10px] px-1.5 py-0.2 bg-stone-900 dark:bg-white text-white dark:text-stone-950 rounded-sm font-bold">
                        YOU
                      </span>
                    )}
                  </div>

                  <div className="relative z-10 flex items-center gap-2">
                    <span className="font-bold text-stone-900 dark:text-white text-xs sm:text-sm">
                      ₹{bid.price_inr_per_kwh.toFixed(2)}
                    </span>
                    {isOwner && (
                      <button
                        onClick={(e) => handleCancel(bid.id, e)}
                        className="text-stone-400 hover:text-stone-900 dark:hover:text-white p-1 rounded-sm transition-colors cursor-pointer"
                        title="Cancel Order"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer Toggle */}
      {(asks.length > 8 || bids.length > 8) && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full py-1.5 text-center text-xs sm:text-sm font-mono font-bold text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          {showAll ? 'Show Fewer Orders' : `View All (${asks.length + bids.length} orders)`}
        </button>
      )}
    </div>
  );
};
