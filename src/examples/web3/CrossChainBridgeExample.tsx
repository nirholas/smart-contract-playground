/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Believe in your code, believe in yourself 💪
 */

import { useState } from 'react';
import { Layers, ArrowRightLeft, Clock, CheckCircle } from 'lucide-react';

interface Bridge {
  name: string;
  fromChain: string;
  toChain: string;
  supportedTokens: string[];
  fee: number;
  estimatedTime: string;
}

interface Transfer {
  id: number;
  bridge: string;
  token: string;
  amount: number;
  status: 'pending' | 'completed';
  timestamp: number;
}

export default function CrossChainBridgeExample() {
  const bridges: Bridge[] = [
    { name: 'Ethereum ↔ Polygon', fromChain: 'Ethereum', toChain: 'Polygon', supportedTokens: ['ETH', 'USDC', 'DAI'], fee: 0.001, estimatedTime: '7-10 min' },
    { name: 'Ethereum ↔ Arbitrum', fromChain: 'Ethereum', toChain: 'Arbitrum', supportedTokens: ['ETH', 'USDC', 'USDT'], fee: 0.0005, estimatedTime: '10-15 min' },
    { name: 'Ethereum ↔ Optimism', fromChain: 'Ethereum', toChain: 'Optimism', supportedTokens: ['ETH', 'DAI', 'USDT'], fee: 0.0008, estimatedTime: '10-15 min' },
  ];

  const [selectedBridge, setSelectedBridge] = useState<Bridge | null>(null);
  const [selectedToken, setSelectedToken] = useState('');
  const [amount, setAmount] = useState('');
  const [transfers, setTransfers] = useState<Transfer[]>([]);

  const handleBridge = () => {
    if (!selectedBridge || !selectedToken || !amount) {
      alert('Please fill all fields');
      return;
    }

    const transfer: Transfer = {
      id: Date.now(),
      bridge: selectedBridge.name,
      token: selectedToken,
      amount: parseFloat(amount),
      status: 'pending',
      timestamp: Date.now(),
    };

    setTransfers([transfer, ...transfers]);
    setAmount('');

    // Simulate completion after 5 seconds
    setTimeout(() => {
      setTransfers(prev => prev.map(t => 
        t.id === transfer.id ? { ...t, status: 'completed' as const } : t
      ));
    }, 5000);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[28px] tracking-tight font-semibold mb-2">Cross-Chain Bridge</h1>
        <p className="text-s-muted">
          Transfer assets between different blockchain networks
        </p>
      </div>

      {/* Available Bridges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {bridges.map((bridge, idx) => (
          <div
            key={idx}
            onClick={() => setSelectedBridge(bridge)}
            className={`card cursor-pointer transition-all ${
              selectedBridge?.name === bridge.name
                ? 'border-s-accent ring-2 ring-s-accent'
                : 'hover:border-s-line-strong'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <Layers className="w-5 h-5 text-s-accent" />
              <span className="text-xs px-2 py-1 bg-s-accent-soft text-s-accent rounded">
                {bridge.estimatedTime}
              </span>
            </div>
            <h3 className="font-semibold mb-2">{bridge.name}</h3>
            <div className="space-y-1 text-xs text-s-muted">
              <p>Fee: {bridge.fee} ETH</p>
              <p>Tokens: {bridge.supportedTokens.join(', ')}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Bridge Interface */}
      {selectedBridge && (
        <div className="card mb-8">
          <h2 className="text-[17px] font-semibold mb-4">Bridge Tokens</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Select Token</label>
              <select
                value={selectedToken}
                onChange={(e) => setSelectedToken(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-s-line bg-s-panel"
              >
                <option value="">Choose a token</option>
                {selectedBridge.supportedTokens.map(token => (
                  <option key={token} value={token}>{token}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Amount</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                className="w-full px-4 py-2 rounded-lg border border-s-line bg-s-panel"
              />
            </div>

            <div className="p-4 bg-s-raised rounded-lg">
              <div className="flex justify-between text-sm mb-2">
                <span>Bridge Fee:</span>
                <span className="font-semibold">{selectedBridge.fee} ETH</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Estimated Time:</span>
                <span className="font-semibold">{selectedBridge.estimatedTime}</span>
              </div>
            </div>

            <button
              onClick={handleBridge}
              disabled={!selectedToken || !amount}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <ArrowRightLeft className="w-4 h-4" />
              Bridge Tokens
            </button>
          </div>
        </div>
      )}

      {/* Transfer History */}
      {transfers.length > 0 && (
        <div className="card">
          <h2 className="text-[17px] font-semibold mb-4">Recent Transfers</h2>
          <div className="space-y-3">
            {transfers.map(transfer => (
              <div key={transfer.id} className="flex items-center justify-between p-4 bg-s-raised rounded-lg">
                <div className="flex-1">
                  <p className="font-semibold">{transfer.amount} {transfer.token}</p>
                  <p className="text-sm text-s-muted">{transfer.bridge}</p>
                </div>
                <div className="flex items-center gap-2">
                  {transfer.status === 'pending' ? (
                    <>
                      <Clock className="w-4 h-4 text-s-warn animate-spin" />
                      <span className="text-sm text-s-warn">Pending</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 text-s-ok" />
                      <span className="text-sm text-s-ok">Completed</span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Demo Notice */}
      <div className="card bg-s-accent-soft border-s-accent/30 mt-6">
        <p className="text-sm text-s-text">
          <strong>Demo Mode:</strong> This demonstrates cross-chain bridges that allow asset transfers between different blockchains. 
          Popular bridges include Polygon Bridge, Arbitrum Bridge, and Optimism Gateway.
        </p>
      </div>
    </div>
  );
}
