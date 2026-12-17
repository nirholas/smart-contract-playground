/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Collaborative Arena Standalone Page
 */

import { useState } from 'react';
import CollaborativeArena from '@/components/Innovation/CollaborativeArena';
import { DemoLayout } from './DemoLayout';

const DEFAULT_CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title Collaborative Challenge Contract
/// @notice Complete the functions to pass all test cases!
contract CollaborativeChallenge {
    mapping(address => uint256) public scores;
    address[] public leaderboard;
    
    event ScoreUpdated(address indexed player, uint256 newScore);
    event ChallengeCompleted(address indexed winner, uint256 reward);
    
    /// @notice TODO: Implement a secure deposit function
    function deposit() external payable {
        // Your code here...
    }
    
    /// @notice TODO: Implement score tracking with overflow protection
    function addScore(address player, uint256 points) external {
        // Your code here...
    }
    
    /// @notice TODO: Return top 3 players
    function getTopPlayers() external view returns (address[] memory) {
        // Your code here...
    }
    
    /// @notice TODO: Implement secure reward distribution
    function distributeReward(address winner) external {
        // Your code here...
    }
}`;

export default function CollaborativeArenaPage() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [logs, setLogs] = useState<Array<{ type: string; message: string; timestamp: number }>>([]);

  const handleLog = (type: 'info' | 'success' | 'error' | 'warning', message: string) => {
    setLogs(prev => [...prev, { type, message, timestamp: Date.now() }]);
  };

  return (
    <DemoLayout
      title="Collaborative Arena"
      description="Work through challenges with scripted AI teammates and collect in-app points"
      codeTitle="Challenge code"
      codeHint="Complete the TODOs with help from AI teammates"
      code={code}
      onCodeChange={setCode}
      logs={logs}
      notes={[
        { title: 'CodePilot', body: 'Posts canned coding suggestions. No AI model is called.' },
        { title: 'Professor AI', body: 'Posts canned explanations of common concepts.' },
        { title: 'Security auditor', body: 'Posts canned security reminders. It does not read your code.' },
      ]}
    >
      <CollaborativeArena onLog={handleLog} />
    </DemoLayout>
  );
}
