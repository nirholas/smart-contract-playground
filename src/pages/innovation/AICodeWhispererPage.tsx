/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 AI Code Whisperer Standalone Page
 */

import { useState } from 'react';
import AICodeWhisperer from '@/components/Innovation/AICodeWhisperer';
import { DemoLayout } from './DemoLayout';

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
    <DemoLayout
      title="AI Code Whisperer"
      description="Rule-based checks for common vulnerabilities and gas pitfalls as you type. A concept demo: no AI model is called."
      codeTitle="Smart contract code"
      codeHint="Edit the code to re-run the rule checks"
      code={code}
      onCodeChange={setCode}
      logs={logs}
      notes={[
        { title: 'Vulnerability detection', body: 'Flags a handful of well-known patterns with text matching (reentrancy ordering, unchecked low-level calls, pre-0.8 arithmetic). It is not an audit and misses most issues.' },
        { title: 'Gas optimization', body: 'Points out loops and gives the standard advice. It does not measure gas.' },
        { title: 'Voice control', body: 'Simulated: no microphone is used. It runs one sample command to show the flow.' },
      ]}
    >
      <AICodeWhisperer code={code} onCodeChange={setCode} onLog={handleLog} />
    </DemoLayout>
  );
}
