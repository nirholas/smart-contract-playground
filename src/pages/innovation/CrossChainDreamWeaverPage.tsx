/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Cross-Chain Dream Weaver Standalone Page
 */

import { useState } from 'react';
import CrossChainDreamWeaver from '@/components/Innovation/CrossChainDreamWeaver';
import { DemoLayout } from './DemoLayout';

const CHAINS: [string, number][] = [
  ['Ethereum', 1],
  ['Polygon', 137],
  ['BSC', 56],
  ['Arbitrum', 42161],
  ['Optimism', 10],
  ['Avalanche', 43114],
  ['Base', 8453],
  ['zkSync', 324],
];

const DEFAULT_CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title Cross-Chain Ready Token
/// @notice A token designed for multi-chain deployment
contract CrossChainToken {
    string public name = "CrossToken";
    string public symbol = "CROSS";
    uint8 public constant decimals = 18;
    uint256 public totalSupply;
    
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    // Cross-chain bridge address (set per chain)
    address public bridge;
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event CrossChainTransfer(uint256 indexed destChainId, address indexed to, uint256 amount);
    
    constructor(uint256 initialSupply) {
        totalSupply = initialSupply * 10 ** decimals;
        balanceOf[msg.sender] = totalSupply;
    }
    
    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }
    
    /// @notice Initiate cross-chain transfer
    function bridgeTransfer(uint256 destChainId, address to, uint256 amount) external {
        require(bridge != address(0), "Bridge not set");
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        
        balanceOf[msg.sender] -= amount;
        totalSupply -= amount;
        
        emit CrossChainTransfer(destChainId, to, amount);
    }
    
    function setBridge(address _bridge) external {
        require(bridge == address(0), "Bridge already set");
        bridge = _bridge;
    }
}`;

export default function CrossChainDreamWeaverPage() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [logs, setLogs] = useState<Array<{ type: string; message: string; timestamp: number }>>([]);

  const handleLog = (type: 'info' | 'success' | 'error' | 'warning', message: string) => {
    setLogs(prev => [...prev, { type, message, timestamp: Date.now() }]);
  };

  return (
    <DemoLayout
      title="Cross-Chain Dream Weaver"
      description="Simulated multi-chain rollout across 8 networks. Cost figures are illustrative and no transactions are sent."
      codeTitle="Cross-chain contract"
      codeHint="Deploy this contract across multiple chains"
      code={code}
      onCodeChange={setCode}
      logs={logs}
      footer={
        <section aria-labelledby="chains" className="mt-10">
          <h2 id="chains" className="mb-3 text-[15px] font-semibold text-s-text">Networks in the simulation</h2>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {CHAINS.map(([name, id]) => (
              <div key={id} className="rounded-xl border border-s-line bg-s-panel px-4 py-3">
                <dt className="text-[14px] font-medium text-s-text">{name}</dt>
                <dd className="font-mono text-[12px] text-s-muted">{id}</dd>
              </div>
            ))}
          </dl>
        </section>
      }
    >
      <CrossChainDreamWeaver onLog={handleLog} />
    </DemoLayout>
  );
}
