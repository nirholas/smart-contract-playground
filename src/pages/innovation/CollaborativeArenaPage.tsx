/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Collaborative Arena Standalone Page
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Users, Sparkles } from 'lucide-react';
import CollaborativeArena from '@/components/Innovation/CollaborativeArena';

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
              <Users className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-[28px] tracking-tight font-semibold flex items-center gap-2">
                Collaborative Arena
                <Sparkles className="w-6 h-6 text-s-warn" />
              </h1>
              <p className="text-s-muted mt-1">
                Work through challenges with scripted AI teammates and collect in-app points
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
              <h2 className="font-semibold text-s-text">Challenge Code</h2>
              <p className="text-sm text-s-muted">Complete the TODOs with help from AI teammates</p>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-96 p-4 font-mono text-sm bg-s-sunken text-s-text resize-none focus:outline-none"
              spellCheck={false}
            />
          </div>

          {/* Arena Panel */}
          <div className="bg-s-panel rounded-xl overflow-hidden">
            <CollaborativeArena 
              onLog={handleLog}
            />
          </div>
        </div>

        {/* Logs */}
        {logs.length > 0 && (
          <div className="mt-6 bg-s-panel rounded-xl p-4">
            <h3 className="font-semibold text-s-text mb-3">Arena Log</h3>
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

        {/* AI Teammates */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-s-panel rounded-lg p-4">
            <h3 className="font-semibold text-s-accent">🤖 CodePilot</h3>
            <p className="text-sm text-s-muted mt-1">
              Posts canned coding suggestions. No AI model is called.
            </p>
          </div>
          <div className="bg-s-panel rounded-lg p-4">
            <h3 className="font-semibold text-s-accent">👨‍🏫 Professor AI</h3>
            <p className="text-sm text-s-muted mt-1">
              Posts canned explanations of common concepts.
            </p>
          </div>
          <div className="bg-s-panel rounded-lg p-4">
            <h3 className="font-semibold text-s-accent">🛡️ Security Auditor</h3>
            <p className="text-sm text-s-muted mt-1">
              Posts canned security reminders. It does not read your code.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
