/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Contract Time Machine Standalone Page
 */

import { useState } from 'react';
import ContractTimeMachine from '@/components/Innovation/ContractTimeMachine';
import { DemoLayout } from './DemoLayout';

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
    <DemoLayout
      title="Contract Time Machine"
      description="Save snapshots of your code, fork them, and run a scripted what-if simulation"
      codeTitle="Smart contract code"
      codeHint="Make changes and travel through time"
      code={code}
      onCodeChange={setCode}
      logs={logs}
      notes={[
        { title: 'Time travel', body: 'Restore any snapshot you saved. Snapshots live in this browser tab and are not shared.' },
        { title: 'Fork reality', body: 'Branch from a snapshot to try a different implementation.' },
        { title: 'Future simulation', body: 'Runs four scripted scenarios with random outcomes. It does not execute your contract and predicts nothing.' },
      ]}
    >
      <ContractTimeMachine currentCode={code} onCodeChange={setCode} onLog={handleLog} />
    </DemoLayout>
  );
}
