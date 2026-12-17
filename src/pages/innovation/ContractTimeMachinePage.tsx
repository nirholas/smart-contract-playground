/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Contract Time Machine Standalone Page
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, Sparkles } from 'lucide-react';
import ContractTimeMachine from '@/components/Innovation/ContractTimeMachine';

const DEFAULT_CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract EvolvingToken {
    string public name = "TimeToken";
    string public symbol = "TIME";
    uint8 public decimals = 18;
    uint256 public totalSupply;
    
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    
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
}`;

export default function ContractTimeMachinePage() {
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
              <Clock className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-[28px] tracking-tight font-semibold flex items-center gap-2">
                Contract Time Machine
                <Sparkles className="w-6 h-6 text-s-warn" />
              </h1>
              <p className="text-s-muted mt-1">
                Save snapshots of your code, fork them, and run a scripted what-if simulation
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
              <h2 className="font-semibold text-s-text">Smart Contract Code</h2>
              <p className="text-sm text-s-muted">Make changes and travel through time</p>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-96 p-4 font-mono text-sm bg-s-sunken text-s-text resize-none focus:outline-none"
              spellCheck={false}
            />
          </div>

          {/* Time Machine Panel */}
          <div className="bg-s-panel rounded-xl overflow-hidden">
            <ContractTimeMachine 
              currentCode={code} 
              onCodeChange={setCode}
              onLog={handleLog}
            />
          </div>
        </div>

        {/* Logs */}
        {logs.length > 0 && (
          <div className="mt-6 bg-s-panel rounded-xl p-4">
            <h3 className="font-semibold text-s-text mb-3">Timeline Log</h3>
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

        {/* Features Info */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-s-panel rounded-lg p-4">
            <h3 className="font-semibold text-s-accent">⏪ Time Travel</h3>
            <p className="text-sm text-s-muted mt-1">
              Restore any snapshot you saved. Snapshots live in this browser tab and are not shared.
            </p>
          </div>
          <div className="bg-s-panel rounded-lg p-4">
            <h3 className="font-semibold text-s-accent">🔀 Fork Reality</h3>
            <p className="text-sm text-s-muted mt-1">
              Branch from a snapshot to try a different implementation.
            </p>
          </div>
          <div className="bg-s-panel rounded-lg p-4">
            <h3 className="font-semibold text-s-accent">🔮 Future Simulation</h3>
            <p className="text-sm text-s-muted mt-1">
              Runs four scripted scenarios with random outcomes. It does not execute your contract and predicts nothing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
