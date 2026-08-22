import React, { useState } from 'react';
import type { Block } from '../types';
import { 
  Link2, 
  ShieldCheck, 
  Hash, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle, 
  Copy, 
  Check, 
  Search 
} from 'lucide-react';
import { WarmGlowBadge } from './ui/WarmGlowBadge';

interface BlockchainExplorerProps {
  blocks: Block[];
}

export const BlockchainExplorer: React.FC<BlockchainExplorerProps> = ({ blocks }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleExpand = (idx: number) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const filteredBlocks = blocks.filter(b => 
    b.hash.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.index.toString().includes(searchQuery) ||
    b.merkle_root.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bouncy-card bg-white dark:bg-[#121215] border border-stone-200 dark:border-stone-800 rounded-md p-6 shadow-2xs space-y-4 transition-colors duration-200">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-sm bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-900 dark:text-white">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-stone-900 dark:text-white">
              Energy Ledger & zk-SNARK
            </h3>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-medium">Immutable settlement chain</p>
          </div>
        </div>
        <WarmGlowBadge size="sm" className="rounded-sm text-xs">
          <ShieldCheck className="w-4 h-4" /> Groth16 Verified
        </WarmGlowBadge>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search by block #, SHA-256 hash, or Merkle root..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-stone-50 dark:bg-[#18181b] border border-stone-200 dark:border-stone-700 rounded-sm pl-9 pr-3.5 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100 font-mono placeholder:text-stone-400 focus:outline-none focus:border-stone-900 dark:focus:border-white"
        />
      </div>

      {/* Block List */}
      <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1 font-mono text-xs sm:text-sm">
        {filteredBlocks.length === 0 ? (
          <div className="text-center py-8 text-stone-400 dark:text-stone-500 text-xs italic">
            No matching blocks found.
          </div>
        ) : (
          filteredBlocks.map((block) => {
            const isExpanded = expandedIndex === block.index;
            const hasTrades = block.trades_count > 0;

            return (
              <div
                key={block.hash}
                className="p-4 rounded-sm border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-[#18181b] space-y-3 transition-colors"
              >
                {/* Block Header */}
                <div
                  onClick={() => toggleExpand(block.index)}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-black text-stone-950 dark:text-white text-sm sm:text-base">
                      Block #{block.index}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-sm bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-bold">
                      {block.trades_count} {block.trades_count === 1 ? 'trade' : 'trades'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-stone-500 dark:text-stone-400 hidden sm:inline font-bold">
                      {block.sim_time}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-stone-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-stone-500" />
                    )}
                  </div>
                </div>

                {/* Hash Display */}
                <div className="flex items-center justify-between bg-white dark:bg-[#121215] p-2.5 rounded-sm border border-stone-200 dark:border-stone-800 text-xs sm:text-sm">
                  <div className="flex items-center gap-2 truncate text-stone-700 dark:text-stone-300 font-bold">
                    <Hash className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span className="truncate font-mono">{block.hash}</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(block.hash)}
                    className="text-stone-400 hover:text-stone-900 dark:hover:text-white p-1 rounded-sm transition-colors cursor-pointer shrink-0"
                    title="Copy Hash"
                  >
                    {copiedHash === block.hash ? (
                      <Check className="w-4 h-4 text-stone-900 dark:text-white font-bold" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="pt-2 border-t border-stone-200 dark:border-stone-800 space-y-2.5 text-xs text-stone-600 dark:text-stone-300 animate-in fade-in">
                    <div className="flex justify-between">
                      <span className="text-stone-500 dark:text-stone-400 font-bold">Merkle Root:</span>
                      <span className="truncate max-w-[220px] text-stone-900 dark:text-white font-mono font-bold">{block.merkle_root}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-stone-500 dark:text-stone-400 font-bold">Previous Hash:</span>
                      <span className="truncate max-w-[220px] text-stone-500 dark:text-stone-400 font-mono font-bold">{block.previous_hash}</span>
                    </div>

                    {/* Zero-Knowledge Proof Banner */}
                    <div className="p-2.5 rounded-sm bg-stone-100 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-stone-900 dark:text-white" />
                        <span className="text-xs text-stone-900 dark:text-stone-100 font-bold">
                          zk-SNARK: {block.zk_verification_status || 'Groth16 Verified'}
                        </span>
                      </div>
                      <span className="text-[10px] text-stone-500 dark:text-stone-400 font-mono">
                        Constraint: Energy Conservation
                      </span>
                    </div>

                    {/* Transactions inside the Block */}
                    {hasTrades && (
                      <div className="space-y-1.5 pt-1">
                        <span className="font-bold text-stone-800 dark:text-stone-200 block text-xs">Settled Trades:</span>
                        {block.trades.map((t) => (
                          <div
                            key={t.id}
                            className="bg-white dark:bg-[#121215] p-2.5 rounded-sm border border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs"
                          >
                            <span className="text-stone-800 dark:text-stone-200 font-bold">
                              {t.seller_node_name.split(' ')[0]} &rarr; {t.buyer_node_name.split(' ')[0]}
                            </span>
                            <span className="font-black text-stone-900 dark:text-white">
                              {t.quantity_kwh.toFixed(1)} kWh @ ₹{t.clearing_price_inr_per_kwh.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
