/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Gas Pattern Scanner Standalone Page
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Brain, Sparkles } from 'lucide-react';
import NeuralGasOracle from '@/components/Innovation/NeuralGasOracle';

const DEFAULT_CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title Gas-Heavy Contract for Optimization
/// @notice This contract has intentionally unoptimized patterns
contract GasHeavyContract {
    // Unoptimized: Using multiple storage slots
    uint256 public value1;
    uint256 public value2;
    uint256 public value3;
    
    // Unoptimized: Dynamic array iteration
    uint256[] public values;
    
    mapping(address => uint256) public balances;
    
    // Gas expensive: Multiple SSTOREs
    function setMultipleValues(uint256 v1, uint256 v2, uint256 v3) external {
        value1 = v1;
        value2 = v2;
        value3 = v3;
    }
    
    // Gas expensive: Loop with storage reads
    function sumAllValues() external view returns (uint256 total) {
        for (uint256 i = 0; i < values.length; i++) {
            total += values[i];
        }
    }
    
    // Gas expensive: String comparison
    function compareStrings(string memory a, string memory b) external pure returns (bool) {
        return keccak256(bytes(a)) == keccak256(bytes(b));
    }
    
    // Could use unchecked for gas savings
    function incrementCounter() external {
        value1 = value1 + 1;
    }
    
    function pushValue(uint256 value) external {
        values.push(value);
    }
    
    function deposit() external payable {
        balances[msg.sender] += msg.value;
    }
}`;

export default function NeuralGasOraclePage() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [logs, setLogs] = useState<Array<{ type: string; message: string; timestamp: number }>>([]);

  const handleLog = (type: 'info' | 'success' | 'error' | 'warning', message: string) => {
    setLogs(prev => [...prev, { type, message, timestamp: Date.now() }]);
  };

  return (
    <div className="min-h-screen bg-s-bg">
      {/* Header */}
      <div className="bg-s-panel text-s-text">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link 
            to="/innovation" 
            className="inline-flex items-center gap-2 text-s-muted hover:text-s-text mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Innovation Hub
          </Link>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-s-raised rounded-xl">
              <Brain className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-[28px] tracking-tight font-semibold flex items-center gap-2">
                Gas Pattern Scanner
                <Sparkles className="w-6 h-6 text-s-warn" />
              </h1>
              <p className="text-s-muted mt-1">
                Pattern-matching scan of your Solidity for gas-heavy code, with the usual fixes. A heuristic, not a trained model.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Code Editor */}
          <div className="bg-s-panel rounded-xl overflow-hidden">
            <div className="border-b border-s-line px-4 py-3">
              <h2 className="font-semibold text-s-text">Contract to Analyze</h2>
              <p className="text-sm text-s-muted">The scanner counts gas-relevant patterns in this code</p>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-96 p-4 font-mono text-sm bg-s-sunken text-s-text resize-none focus:outline-none"
              spellCheck={false}
            />
          </div>

          {/* Gas Pattern Scanner Panel */}
          <div className="bg-s-panel rounded-xl overflow-hidden">
            <NeuralGasOracle 
              code={code}
              onLog={handleLog}
            />
          </div>
        </div>

        {/* Logs */}
        {logs.length > 0 && (
          <div className="mt-6 bg-s-panel rounded-xl p-4">
            <h3 className="font-semibold text-s-text mb-3">Scan Log</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {logs.slice(-10).reverse().map((log, i) => (
                <div 
                  key={i}
                  className={`text-sm px-3 py-2 rounded ${
                    log.type === 'error' ? 'bg-s-err/10 text-s-err' :
                    log.type === 'warning' ? 'bg-s-warn/10 text-s-warn' :
                    log.type === 'success' ? 'bg-s-ok/10 text-s-ok' :
                    'bg-s-raised text-s-muted'
                  }`}
                >
                  {log.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* What it does */}
        <div className="mt-8 bg-s-panel rounded-lg p-6">
          <h3 className="font-semibold text-s-accent">What this tool does</h3>
          <p className="text-sm text-s-muted mt-2">
            It strips comments, then counts mappings, dynamic arrays, loops, external calls, revert strings and events
            with regular expressions and lists the standard fix for each. There is no machine-learning model, no gas
            measurement and no price prediction behind it. To see real gas numbers, compile the contract in the IDE.
          </p>
        </div>
      </div>
    </div>
  );
}
