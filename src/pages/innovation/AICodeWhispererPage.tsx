/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 AI Code Whisperer Standalone Page
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Brain, Sparkles } from 'lucide-react';
import AICodeWhisperer from '@/components/Innovation/AICodeWhisperer';

const DEFAULT_CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract VulnerableContract {
    mapping(address => uint256) public balances;
    
    function deposit() external payable {
        balances[msg.sender] += msg.value;
    }
    
    // ⚠️ Vulnerable to reentrancy!
    function withdraw(uint256 amount) external {
        require(balances[msg.sender] >= amount, "Insufficient balance");
        
        // External call before state update - vulnerability!
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");
        
        balances[msg.sender] -= amount;
    }
    
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}`;

export default function AICodeWhispererPage() {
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
                AI Code Whisperer
                <Sparkles className="w-6 h-6 text-s-warn" />
              </h1>
              <p className="text-s-muted mt-1">
                Rule-based checks for common vulnerabilities and gas pitfalls as you type. A concept demo: no AI model is called.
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
              <p className="text-sm text-s-muted">Edit the code to re-run the rule checks</p>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-96 p-4 font-mono text-sm bg-s-sunken text-s-text resize-none focus:outline-none"
              spellCheck={false}
            />
          </div>

          {/* AI Whisperer Panel */}
          <div className="bg-s-panel rounded-xl overflow-hidden">
            <AICodeWhisperer 
              code={code} 
              onCodeChange={setCode}
              onLog={handleLog}
            />
          </div>
        </div>

        {/* Logs */}
        {logs.length > 0 && (
          <div className="mt-6 bg-s-panel rounded-xl p-4">
            <h3 className="font-semibold text-s-text mb-3">Activity Log</h3>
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
            <h3 className="font-semibold text-s-accent">🔍 Vulnerability Detection</h3>
            <p className="text-sm text-s-muted mt-1">
              Flags a handful of well-known patterns with text matching (reentrancy ordering, unchecked low-level calls, pre-0.8 arithmetic). It is not an audit and misses most issues.
            </p>
          </div>
          <div className="bg-s-panel rounded-lg p-4">
            <h3 className="font-semibold text-s-accent">⚡ Gas Optimization</h3>
            <p className="text-sm text-s-muted mt-1">
              Points out loops and gives the standard advice. It does not measure gas.
            </p>
          </div>
          <div className="bg-s-panel rounded-lg p-4">
            <h3 className="font-semibold text-s-ok">🎤 Voice Control</h3>
            <p className="text-sm text-s-muted mt-1">
              Simulated: no microphone is used. It runs one sample command to show the flow.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
