/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 The best code comes from the heart ❤️
 */

/**
 * DeFi Dashboard Widget
 * Displays DeFi protocol TVL and yield information
 * Can be embedded in the playground or any page
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  useTopProtocols, 
  useTopYields, 
  useTopChains,
  useChainDeFi 
} from '../hooks/useMarketData';
import { type ProtocolTVL, type YieldPool, type ChainTVL } from '../services/marketData';

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function formatTVL(tvl: number | null | undefined): string {
  if (tvl === null || tvl === undefined) return 'N/A';
  if (tvl >= 1e9) return `$${(tvl / 1e9).toFixed(2)}B`;
  if (tvl >= 1e6) return `$${(tvl / 1e6).toFixed(2)}M`;
  if (tvl >= 1e3) return `$${(tvl / 1e3).toFixed(2)}K`;
  return `$${tvl.toFixed(2)}`;
}

// ============================================================
// PROTOCOL CARD
// ============================================================

function ProtocolCard({ protocol, rank }: { protocol: ProtocolTVL; rank: number }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-s-panel rounded-lg hover:bg-s-raised transition-colors">
      <span className="text-s-muted text-sm w-6">{rank}</span>
      {protocol.logo && (
        <img src={protocol.logo} alt={protocol.name} className="w-8 h-8 rounded-full" />
      )}
      <div className="flex-1 min-w-0">
        <div className="text-s-text font-medium truncate">{protocol.name}</div>
        <div className="text-s-muted text-xs">{protocol.category || 'DeFi'}</div>
      </div>
      <div className="text-right">
        <div className="text-s-text font-medium">{formatTVL(protocol.tvl)}</div>
        <div className={`text-xs ${(protocol.change_1d || 0) >= 0 ? 'text-s-ok' : 'text-s-err'}`}>
          {(protocol.change_1d || 0) >= 0 ? '+' : ''}{(protocol.change_1d || 0).toFixed(2)}%
        </div>
      </div>
    </div>
  );
}

// ============================================================
// YIELD CARD
// ============================================================

function YieldCard({ pool }: { pool: YieldPool }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-s-panel rounded-lg hover:bg-s-raised transition-colors">
      <div className="flex-1 min-w-0">
        <div className="text-s-text font-medium truncate">{pool.symbol}</div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-s-muted text-xs">{pool.project}</span>
          <span className="bg-s-raised text-s-muted text-xs px-1.5 py-0.5 rounded">
            {pool.chain}
          </span>
          {pool.stablecoin && (
            <span className="bg-s-ok/10 text-s-ok text-xs px-1.5 py-0.5 rounded">
              Stable
            </span>
          )}
        </div>
      </div>
      <div className="text-right">
        <div className="text-s-ok font-semibold text-lg">{pool.apy?.toFixed(2)}%</div>
        <div className="text-s-muted text-xs">TVL: {formatTVL(pool.tvlUsd)}</div>
      </div>
    </div>
  );
}

// ============================================================
// CHAIN CARD
// ============================================================

function ChainCard({ chain, rank }: { chain: ChainTVL; rank: number }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-s-panel rounded-lg hover:bg-s-raised transition-colors">
      <span className="text-s-muted text-sm w-6">{rank}</span>
      <div className="flex-1 min-w-0">
        <div className="text-s-text font-medium truncate">{chain.name}</div>
        <div className="text-s-muted text-xs">{chain.tokenSymbol || '-'}</div>
      </div>
      <div className="text-s-text font-medium">{formatTVL(chain.tvl)}</div>
    </div>
  );
}

// ============================================================
// MAIN WIDGET COMPONENTS
// ============================================================

interface DeFiWidgetProps {
  className?: string;
  limit?: number;
}

/**
 * Top DeFi Protocols Widget
 */
export function TopProtocolsWidget({ className = '', limit = 5 }: DeFiWidgetProps) {
  const { data, loading, error } = useTopProtocols(limit);

  return (
    <div className={`bg-s-sunken rounded-xl p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-s-text font-semibold flex items-center gap-2">
          🏦 Top DeFi Protocols
        </h3>
        <Link to="/markets" className="text-s-accent text-sm hover:underline">
          View All →
        </Link>
      </div>
      
      {loading && (
        <div className="space-y-2 animate-pulse">
          {[...Array(limit)].map((_, i) => (
            <div key={i} className="h-16 bg-s-panel rounded-lg"></div>
          ))}
        </div>
      )}
      
      {error && (
        <div className="text-center py-6 text-s-err text-sm">
          Failed to load protocols
        </div>
      )}
      
      {data && (
        <div className="space-y-2">
          {data.map((protocol, index) => (
            <ProtocolCard key={protocol.id} protocol={protocol} rank={index + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Top Yields Widget
 */
export function TopYieldsWidget({ className = '', limit = 5 }: DeFiWidgetProps) {
  const { data, loading, error } = useTopYields(limit);
  const [showStable, setShowStable] = useState(false);

  const filteredData = showStable 
    ? data?.filter(p => p.stablecoin)?.slice(0, limit)
    : data;

  return (
    <div className={`bg-s-sunken rounded-xl p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-s-text font-semibold flex items-center gap-2">
          📈 Top Yields
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowStable(!showStable)}
            className={`text-xs px-2 py-1 rounded ${
              showStable 
                ? 'bg-s-ok/10 text-s-ok' 
                : 'bg-s-raised text-s-muted hover:text-s-text'
            }`}
          >
            Stables
          </button>
          <Link to="/markets" className="text-s-accent text-sm hover:underline">
            View All →
          </Link>
        </div>
      </div>
      
      {loading && (
        <div className="space-y-2 animate-pulse">
          {[...Array(limit)].map((_, i) => (
            <div key={i} className="h-16 bg-s-panel rounded-lg"></div>
          ))}
        </div>
      )}
      
      {error && (
        <div className="text-center py-6 text-s-err text-sm">
          Failed to load yields
        </div>
      )}
      
      {filteredData && (
        <div className="space-y-2">
          {filteredData.map((pool) => (
            <YieldCard key={pool.pool} pool={pool} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Top Chains Widget
 */
export function TopChainsWidget({ className = '', limit = 5 }: DeFiWidgetProps) {
  const { data, loading, error } = useTopChains(limit);

  return (
    <div className={`bg-s-sunken rounded-xl p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-s-text font-semibold flex items-center gap-2">
          ⛓️ Top Chains by TVL
        </h3>
        <Link to="/markets" className="text-s-accent text-sm hover:underline">
          View All →
        </Link>
      </div>
      
      {loading && (
        <div className="space-y-2 animate-pulse">
          {[...Array(limit)].map((_, i) => (
            <div key={i} className="h-14 bg-s-panel rounded-lg"></div>
          ))}
        </div>
      )}
      
      {error && (
        <div className="text-center py-6 text-s-err text-sm">
          Failed to load chains
        </div>
      )}
      
      {data && (
        <div className="space-y-2">
          {data.map((chain, index) => (
            <ChainCard key={chain.name} chain={chain} rank={index + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Chain-specific DeFi Widget
 */
export function ChainDeFiWidget({ 
  chain, 
  className = '' 
}: { 
  chain: string; 
  className?: string;
}) {
  const { data, loading, error } = useChainDeFi(chain);

  if (loading) {
    return (
      <div className={`bg-s-sunken rounded-xl p-4 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-s-panel rounded w-1/3"></div>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 bg-s-panel rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={`bg-s-sunken rounded-xl p-4 ${className}`}>
        <p className="text-s-err text-center py-6">Failed to load {chain} DeFi data</p>
      </div>
    );
  }

  return (
    <div className={`bg-s-sunken rounded-xl p-4 ${className}`}>
      <h3 className="text-s-text font-semibold mb-4">
        🌐 {chain.charAt(0).toUpperCase() + chain.slice(1)} DeFi
      </h3>
      
      {/* Top Protocols on Chain */}
      {data.protocols.length > 0 && (
        <div className="mb-6">
          <h4 className="text-s-muted text-[14px] mb-3">Top Protocols</h4>
          <div className="space-y-2">
            {data.protocols.slice(0, 5).map((protocol, index) => (
              <ProtocolCard key={protocol.id} protocol={protocol} rank={index + 1} />
            ))}
          </div>
        </div>
      )}
      
      {/* Top Yields on Chain */}
      {data.yields.length > 0 && (
        <div>
          <h4 className="text-s-muted text-[14px] mb-3">Top Yields</h4>
          <div className="space-y-2">
            {data.yields.slice(0, 5).map((pool) => (
              <YieldCard key={pool.pool} pool={pool} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Compact DeFi Summary Widget
 * Shows quick stats in a horizontal layout
 */
export function DeFiSummaryBar({ className = '' }: { className?: string }) {
  const { data: protocols } = useTopProtocols(1);
  const { data: chains } = useTopChains(1);
  const { data: yields } = useTopYields(1);

  const topProtocol = protocols?.[0];
  const topChain = chains?.[0];
  const topYield = yields?.[0];

  return (
    <div className={`flex flex-wrap items-center gap-6 text-sm ${className}`}>
      {topProtocol && (
        <div className="flex items-center gap-2">
          <span className="text-s-muted">Top Protocol:</span>
          <span className="text-s-text font-medium">{topProtocol.name}</span>
          <span className="text-s-muted">{formatTVL(topProtocol.tvl)}</span>
        </div>
      )}
      
      {topChain && (
        <div className="flex items-center gap-2">
          <span className="text-s-muted">Top Chain:</span>
          <span className="text-s-text font-medium">{topChain.name}</span>
          <span className="text-s-muted">{formatTVL(topChain.tvl)}</span>
        </div>
      )}
      
      {topYield && (
        <div className="flex items-center gap-2">
          <span className="text-s-muted">Top Yield:</span>
          <span className="text-s-text font-medium">{topYield.project}</span>
          <span className="text-s-ok">{topYield.apy?.toFixed(2)}% APY</span>
        </div>
      )}
      
      <Link to="/markets" className="text-s-accent hover:underline">
        View Markets →
      </Link>
    </div>
  );
}
