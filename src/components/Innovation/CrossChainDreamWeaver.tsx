/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Write code that makes you proud 🏆
 */

import { useState } from 'react';
import {
  GitBranch,
  Globe,
  Zap,
  CheckCircle,
  AlertCircle,
  Link as LinkIcon,
  Rocket,
  DollarSign,
  Clock,
  Network,
  Sparkles
} from 'lucide-react';

type SyncMode = 'sequential' | 'parallel' | 'smart';
const SYNC_MODES: readonly SyncMode[] = ['sequential', 'parallel', 'smart'];

interface Chain {
  id: number;
  name: string;
  logo: string;
  color: string;
  gasPrice: number;
  blockTime: number;
  deployed: boolean;
  deploymentCost: number;
  contractAddress?: string;
  verified: boolean;
}

interface Bridge {
  from: string;
  to: string;
  protocol: string;
  cost: number;
}

export default function CrossChainDreamWeaver({
  onLog
}: {
  onLog: (type: 'info' | 'success' | 'error' | 'warning', message: string) => void;
}) {
  const [selectedChains, setSelectedChains] = useState<number[]>([1]);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentProgress, setDeploymentProgress] = useState<Record<number, number>>({});
  const [bridges, setBridges] = useState<Bridge[]>([]);
  const [syncMode, setSyncMode] = useState<SyncMode>('smart');
  const [, setTotalCost] = useState(0);
  
  const chains: Chain[] = [
    {
      id: 1,
      name: 'Ethereum',
      logo: '⟠',
      color: 'bg-s-accent',
      gasPrice: 30,
      blockTime: 12,
      deployed: false,
      deploymentCost: 250,
      verified: false
    },
    {
      id: 137,
      name: 'Polygon',
      logo: '⬢',
      color: 'bg-s-accent',
      gasPrice: 50,
      blockTime: 2,
      deployed: false,
      deploymentCost: 15,
      verified: false
    },
    {
      id: 56,
      name: 'BSC',
      logo: '◆',
      color: 'bg-s-warn',
      gasPrice: 5,
      blockTime: 3,
      deployed: false,
      deploymentCost: 8,
      verified: false
    },
    {
      id: 42161,
      name: 'Arbitrum',
      logo: '◉',
      color: 'bg-s-accent',
      gasPrice: 0.5,
      blockTime: 0.25,
      deployed: false,
      deploymentCost: 2,
      verified: false
    },
    {
      id: 10,
      name: 'Optimism',
      logo: '○',
      color: 'bg-s-err',
      gasPrice: 0.3,
      blockTime: 2,
      deployed: false,
      deploymentCost: 3,
      verified: false
    },
    {
      id: 43114,
      name: 'Avalanche',
      logo: '▲',
      color: 'bg-s-err',
      gasPrice: 25,
      blockTime: 2,
      deployed: false,
      deploymentCost: 20,
      verified: false
    },
    {
      id: 250,
      name: 'Fantom',
      logo: '◊',
      color: 'bg-s-accent',
      gasPrice: 20,
      blockTime: 1,
      deployed: false,
      deploymentCost: 5,
      verified: false
    },
    {
      id: 100,
      name: 'Gnosis',
      logo: '◎',
      color: 'bg-s-ok',
      gasPrice: 2,
      blockTime: 5,
      deployed: false,
      deploymentCost: 1,
      verified: false
    }
  ];

  const [chainStates, setChainStates] = useState<Chain[]>(chains);

  const toggleChain = (chainId: number) => {
    setSelectedChains(prev =>
      prev.includes(chainId)
        ? prev.filter(id => id !== chainId)
        : [...prev, chainId]
    );
  };

  const calculateTotalCost = () => {
    const cost = selectedChains.reduce((sum, chainId) => {
      const chain = chainStates.find(c => c.id === chainId);
      return sum + (chain?.deploymentCost || 0);
    }, 0);
    setTotalCost(cost);
    return cost;
  };

  const deployToAllChains = async () => {
    if (selectedChains.length === 0) {
      onLog('error', 'Select at least one chain');
      return;
    }

    setIsDeploying(true);
    const cost = calculateTotalCost();
    onLog('info', `🚀 Deploying to ${selectedChains.length} chains... Total cost: $${cost}`);

    // Deploy based on mode
    if (syncMode === 'parallel') {
      await deployParallel();
    } else if (syncMode === 'sequential') {
      await deploySequential();
    } else {
      await deploySmart();
    }

    setIsDeploying(false);
    onLog('success', `🎉 Successfully deployed to ${selectedChains.length} chains!`);
    
    // Auto-setup bridges
    if (selectedChains.length > 1) {
      setupBridges();
    }
  };

  const deploySequential = async () => {
    for (const chainId of selectedChains) {
      await deployToChain(chainId);
    }
  };

  const deployParallel = async () => {
    await Promise.all(selectedChains.map(chainId => deployToChain(chainId)));
  };

  const deploySmart = async () => {
    // Deploy to cheapest chains first
    const sortedChains = [...selectedChains].sort((a, b) => {
      const chainA = chainStates.find(c => c.id === a);
      const chainB = chainStates.find(c => c.id === b);
      return (chainA?.deploymentCost || 0) - (chainB?.deploymentCost || 0);
    });

    onLog('info', '🧠 Smart deployment: Optimizing order by cost...');
    
    // Deploy in batches of 3
    for (let i = 0; i < sortedChains.length; i += 3) {
      const batch = sortedChains.slice(i, i + 3);
      await Promise.all(batch.map(chainId => deployToChain(chainId)));
    }
  };

  const deployToChain = async (chainId: number) => {
    const chain = chainStates.find(c => c.id === chainId);
    if (!chain) return;

    onLog('info', `📡 Deploying to ${chain.name}...`);

    // Simulate deployment progress
    for (let progress = 0; progress <= 100; progress += 10) {
      setDeploymentProgress(prev => ({ ...prev, [chainId]: progress }));
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Generate contract address
    const address = `0x${Math.random().toString(16).slice(2, 42).padStart(40, '0')}`;
    
    setChainStates(prev =>
      prev.map(c =>
        c.id === chainId
          ? { ...c, deployed: true, contractAddress: address, verified: true }
          : c
      )
    );

    onLog('success', `✅ ${chain.name}: ${address}`);
  };

  const setupBridges = () => {
    onLog('info', '🌉 Setting up cross-chain bridges...');
    
    const newBridges: Bridge[] = [];
    const selectedChainData = chainStates.filter(c => selectedChains.includes(c.id));

    // Create bridges between adjacent chains
    for (let i = 0; i < selectedChainData.length - 1; i++) {
      newBridges.push({
        from: selectedChainData[i].name,
        to: selectedChainData[i + 1].name,
        protocol: 'LayerZero',
        cost: 5
      });
    }

    setBridges(newBridges);
    onLog('success', `🌉 Set up ${newBridges.length} bridges`);
  };

  const verifyAllContracts = async () => {
    onLog('info', '🔍 Verifying contracts on block explorers...');
    
    for (const chainId of selectedChains) {
      const chain = chainStates.find(c => c.id === chainId);
      if (!chain?.deployed) continue;
      
      await new Promise(resolve => setTimeout(resolve, 500));
      onLog('success', `✓ Verified on ${chain.name}scan`);
    }
  };

  const getNetworkStats = () => {
    const deployed = chainStates.filter(c => c.deployed).length;
    const totalGas = selectedChains.reduce((sum, id) => {
      const chain = chainStates.find(c => c.id === id);
      return sum + (chain?.gasPrice || 0);
    }, 0);
    const avgBlockTime = selectedChains.reduce((sum, id) => {
      const chain = chainStates.find(c => c.id === id);
      return sum + (chain?.blockTime || 0);
    }, 0) / selectedChains.length;

    return { deployed, totalGas, avgBlockTime };
  };

  const stats = getNetworkStats();

  return (
    <div className="bg-s-panel h-full flex flex-col">
      {/* Header */}
      <div className="bg-s-panel p-4 text-s-text">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Globe className="w-6 h-6" />
            <h3 className="font-semibold text-[15px]">Cross-Chain Dream Weaver</h3>
            <span className="px-2 py-0.5 text-xs bg-s-warn/10 text-s-warn rounded border border-s-warn/30">
              Concept Demo
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={deployToAllChains}
              disabled={isDeploying || selectedChains.length === 0}
              className="px-4 py-2 bg-s-raised hover:bg-s-line rounded-lg text-sm font-medium transition-all disabled:opacity-50 flex items-center space-x-2"
            >
              <Rocket className="w-4 h-4" />
              <span>{isDeploying ? 'Deploying...' : 'Deploy All'}</span>
            </button>
            <button
              onClick={verifyAllContracts}
              disabled={!chainStates.some(c => c.deployed) || isDeploying}
              className="px-4 py-2 bg-s-raised hover:bg-s-line rounded-lg text-sm font-medium transition-all disabled:opacity-50"
            >
              🔍 Verify
            </button>
          </div>
        </div>

        {/* Deployment Mode */}
        <div className="flex items-center space-x-4 text-sm">
          <span>Deployment Strategy:</span>
          {SYNC_MODES.map((mode) => (
            <label key={mode} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={syncMode === mode}
                onChange={() => setSyncMode(mode)}
                className="rounded-full"
              />
              <span className="capitalize">{mode}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Stats Dashboard */}
      <div className="bg-s-panel p-4 border-b border-s-ok/30">
        <div className="grid grid-cols-4 gap-4 text-center text-sm">
          <div>
            <div className="text-2xl font-semibold text-s-ok">
              {selectedChains.length}
            </div>
            <div className="text-xs text-s-muted">Selected Chains</div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-s-muted">
              {stats.deployed}
            </div>
            <div className="text-xs text-s-muted">Deployed</div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-s-muted">
              {bridges.length}
            </div>
            <div className="text-xs text-s-muted">Bridges Active</div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-s-ok">
              ${calculateTotalCost()}
            </div>
            <div className="text-xs text-s-muted">Total Cost</div>
          </div>
        </div>
      </div>

      {/* Chain Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-4 mb-6">
          {chainStates.map((chain) => {
            const isSelected = selectedChains.includes(chain.id);
            const progress = deploymentProgress[chain.id] || 0;

            return (
              <div
                key={chain.id}
                onClick={() => !isDeploying && toggleChain(chain.id)}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-s-ok bg-s-ok/10'
                    : 'border-s-line bg-s-panel hover:border-s-ok/30'
                } ${chain.deployed ? 'ring-2 ring-s-ok' : ''}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 ${chain.color} rounded-full flex items-center justify-center text-2xl`}>
                      {chain.logo}
                    </div>
                    <div>
                      <h4 className="font-semibold">{chain.name}</h4>
                      <div className="text-xs text-s-muted">
                        Chain ID: {chain.id}
                      </div>
                    </div>
                  </div>
                  {chain.deployed ? (
                    <CheckCircle className="w-6 h-6 text-s-ok" />
                  ) : isSelected ? (
                    <div className="w-6 h-6 rounded-full border-2 border-s-ok bg-s-ok/10" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-s-line" />
                  )}
                </div>

                {/* Chain Metrics */}
                <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                  <div className="flex items-center space-x-1">
                    <Zap className="w-3 h-3 text-s-warn" />
                    <span>{chain.gasPrice} gwei</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-s-accent" />
                    <span>{chain.blockTime}s block</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <DollarSign className="w-3 h-3 text-s-ok" />
                    <span>${chain.deploymentCost}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    {chain.verified ? (
                      <>
                        <CheckCircle className="w-3 h-3 text-s-ok" />
                        <span className="text-s-ok">Verified</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3 text-s-faint" />
                        <span className="text-s-muted">Not verified</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Deployment Progress */}
                {isDeploying && isSelected && progress < 100 && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span>Deploying...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-s-raised rounded-full h-2">
                      <div
                        className="bg-s-accent h-2 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Contract Address */}
                {chain.contractAddress && (
                  <div className="mt-3 p-2 bg-s-ok/10 rounded text-xs font-mono break-all">
                    {chain.contractAddress}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Cross-Chain Bridges */}
        {bridges.length > 0 && (
          <div className="mt-6">
            <h4 className="text-[14px] font-semibold mb-3 flex items-center">
              <LinkIcon className="w-4 h-4 mr-2" />
              Active Cross-Chain Bridges
            </h4>
            <div className="space-y-2">
              {bridges.map((bridge, i) => (
                <div
                  key={i}
                  className="p-3 bg-s-panel rounded-lg border border-s-line flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <GitBranch className="w-4 h-4 text-s-accent" />
                    <span className="text-sm font-medium">
                      {bridge.from} ↔ {bridge.to}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs">
                    <span className="px-2 py-1 bg-s-accent-soft text-s-accent rounded">
                      {bridge.protocol}
                    </span>
                    <span className="text-s-muted">${bridge.cost}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          <button
            onClick={() => setSelectedChains(chainStates.map(c => c.id))}
            disabled={isDeploying}
            className="px-4 py-2 bg-s-ok/10 text-s-ok rounded-lg text-sm font-medium hover:bg-s-ok/20 transition-all disabled:opacity-50"
          >
            Select All
          </button>
          <button
            onClick={() => setSelectedChains([])}
            disabled={isDeploying}
            className="px-4 py-2 bg-s-raised text-s-muted rounded-lg text-sm font-medium hover:bg-s-line transition-all disabled:opacity-50"
          >
            Clear All
          </button>
          <button
            onClick={() => {
              // Select cheapest chains
              const cheapest = [...chainStates]
                .sort((a, b) => a.deploymentCost - b.deploymentCost)
                .slice(0, 3)
                .map(c => c.id);
              setSelectedChains(cheapest);
            }}
            disabled={isDeploying}
            className="px-4 py-2 bg-s-ok/10 text-s-ok rounded-lg text-sm font-medium hover:bg-s-ok/20 transition-all disabled:opacity-50"
          >
            Cheapest 3
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-s-panel p-4 border-t border-s-ok/30">
        <div className="flex items-center justify-between text-xs">
          <span className="text-s-muted flex items-center">
            <Network className="w-3 h-3 mr-1" />
            8 networks supported
          </span>
          <span className="text-s-muted flex items-center">
            <Sparkles className="w-3 h-3 mr-1" />
            One-click multi-chain deployment
          </span>
        </div>
      </div>
    </div>
  );
}
