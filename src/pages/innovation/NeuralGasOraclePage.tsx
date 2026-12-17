/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Gas Pattern Scanner Standalone Page
 */

import { useState } from 'react';
import NeuralGasOracle from '@/components/Innovation/NeuralGasOracle';
import { DemoLayout } from './DemoLayout';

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
    <DemoLayout
      title="Gas Pattern Scanner"
      description="Pattern-matching scan of your Solidity for gas-heavy code, with the usual fixes. A heuristic, not a trained model."
      codeTitle="Contract to analyze"
      codeHint="The scanner counts gas-relevant patterns in this code"
      code={code}
      onCodeChange={setCode}
      logs={logs}
      notes={[
        { title: 'What this tool does', body: 'It strips comments, then counts mappings, dynamic arrays, loops, external calls, revert strings and events with regular expressions and lists the standard fix for each. There is no machine-learning model, no gas measurement and no price prediction behind it. To see real gas numbers, compile the contract in the IDE.' },
      ]}
    >
      <NeuralGasOracle code={code} onLog={handleLog} />
    </DemoLayout>
  );
}
