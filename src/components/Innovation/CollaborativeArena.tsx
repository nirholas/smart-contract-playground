/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Every semicolon has a purpose 😊
 */

import { useState, useEffect, useEffectEvent } from 'react';
import {
  Users,
  MessageSquare,
  Trophy,
  Target,
  Timer,
  TrendingUp,
  Star,
  Rocket
} from 'lucide-react';

interface Participant {
  id: string;
  name: string;
  avatar: string;
  cursor: { line: number; column: number };
  color: string;
  score: number;
  rank: 'novice' | 'intermediate' | 'expert' | 'master';
  isAI: boolean;
  status: 'typing' | 'thinking' | 'idle';
}

interface CodeChallenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'insane';
  timeLimit: number;
  bounty: number;
  testCases: Array<{ input: unknown; expected: unknown }>;
  hints: string[];
}

export default function CollaborativeArena({
  onLog
}: {
  onLog: (type: 'info' | 'success' | 'error' | 'warning', message: string) => void;
}) {
  const [participants, setParticipants] = useState<Participant[]>([
    {
      id: 'user-1',
      name: 'You',
      avatar: '👤',
      cursor: { line: 1, column: 1 },
      color: '#3B82F6',
      score: 0,
      rank: 'intermediate',
      isAI: false,
      status: 'idle'
    }
  ]);

  const [aiAssistants, setAiAssistants] = useState<Participant[]>([]);
  const [challenge, setChallenge] = useState<CodeChallenge | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [messages, setMessages] = useState<Array<{
    id: string;
    sender: string;
    message: string;
    timestamp: number;
    type: 'chat' | 'system' | 'hint' | 'achievement';
  }>>([]);
  const [showChat, setShowChat] = useState(true);
  const [competitiveMode, setCompetitiveMode] = useState(false);
  const [collaborationScore, setCollaborationScore] = useState(0);

  const challenges: CodeChallenge[] = [
    {
      id: 'defi-swap',
      title: '💱 DeFi Token Swap',
      description: 'Build a secure token swap function with slippage protection',
      difficulty: 'hard',
      timeLimit: 300,
      bounty: 500,
      testCases: [
        { input: { tokenA: 100, tokenB: 200 }, expected: { success: true } }
      ],
      hints: [
        'Consider using the constant product formula',
        'Add slippage tolerance checks',
        'Protect against reentrancy'
      ]
    },
    {
      id: 'nft-auction',
      title: '🎨 NFT Auction Contract',
      description: 'Create an English auction for NFTs with auto-refunds',
      difficulty: 'medium',
      timeLimit: 240,
      bounty: 350,
      testCases: [
        { input: { bid: 1000 }, expected: { highestBid: 1000 } }
      ],
      hints: [
        'Track highest bidder and amount',
        'Implement withdrawal pattern',
        'Add time-based auction end'
      ]
    },
    {
      id: 'multisig-wallet',
      title: '🔐 Multi-Signature Wallet',
      description: 'Build a wallet requiring M-of-N signatures',
      difficulty: 'insane',
      timeLimit: 420,
      bounty: 1000,
      testCases: [
        { input: { required: 2, total: 3 }, expected: { success: true } }
      ],
      hints: [
        'Use arrays to track approvals',
        'Implement execute only when threshold met',
        'Consider replay attack protection'
      ]
    }
  ];

  // Spawn AI Assistants
  const spawnAIAssistant = (type: 'copilot' | 'mentor' | 'critic') => {
    const aiProfiles = {
      copilot: {
        name: '🤖 CodePilot',
        avatar: '🤖',
        color: '#8B5CF6',
        rank: 'expert' as const,
        personality: 'writes clean, efficient code'
      },
      mentor: {
        name: '👨‍🏫 Professor AI',
        avatar: '👨‍🏫',
        color: '#10B981',
        rank: 'master' as const,
        personality: 'explains concepts and best practices'
      },
      critic: {
        name: '🔍 Security Auditor',
        avatar: '🔍',
        color: '#EF4444',
        rank: 'expert' as const,
        personality: 'finds vulnerabilities and suggests fixes'
      }
    };

    const profile = aiProfiles[type];
    const newAI: Participant = {
      id: `ai-${Date.now()}`,
      ...profile,
      cursor: { line: 1, column: 1 },
      score: 0,
      isAI: true,
      status: 'idle'
    };

    setAiAssistants(prev => [...prev, newAI]);
    setParticipants(prev => [...prev, newAI]);
    
    addMessage('system', `${profile.name} joined the arena!`, 'system');
    onLog('success', `✨ ${profile.name} is now assisting you!`);

    // AI starts contributing
    setTimeout(() => aiContribute(newAI, type), 2000);
  };

  const aiContribute = (ai: Participant, type: 'copilot' | 'mentor' | 'critic') => {
    const contributions = {
      copilot: [
        '💡 I can optimize this loop for better gas efficiency',
        '🔧 Let me add error handling here',
        '✨ I\'ll implement the missing function'
      ],
      mentor: [
        '📚 This pattern is called "Checks-Effects-Interactions"',
        '🎓 Consider using OpenZeppelin\'s implementation',
        '💭 Here\'s why we use this approach...'
      ],
      critic: [
        '⚠️ This could be vulnerable to reentrancy',
        '🔒 Missing access control on this function',
        '🛡️ Add input validation here'
      ]
    };

    const contribution = contributions[type][Math.floor(Math.random() * contributions[type].length)];
    addMessage(ai.name, contribution, 'hint');

    // Simulate AI typing
    setParticipants(prev =>
      prev.map(p => p.id === ai.id ? { ...p, status: 'typing' as const } : p)
    );

    setTimeout(() => {
      setParticipants(prev =>
        prev.map(p => p.id === ai.id ? { ...p, status: 'idle' as const } : p)
      );
    }, 2000);
  };

  const startChallenge = (challengeId: string) => {
    const selectedChallenge = challenges.find(c => c.id === challengeId);
    if (!selectedChallenge) return;

    setChallenge(selectedChallenge);
    setTimeRemaining(selectedChallenge.timeLimit);
    addMessage('system', `🎯 Challenge Started: ${selectedChallenge.title}`, 'system');
    addMessage('system', selectedChallenge.description, 'system');
    onLog('info', `⏱️ You have ${selectedChallenge.timeLimit} seconds!`);
  };

  // Timer
  const expireChallenge = useEffectEvent(() => endChallenge(false));
  useEffect(() => {
    if (timeRemaining !== null && timeRemaining > 0) {
      const timer = setTimeout(() => setTimeRemaining(timeRemaining - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0) {
      expireChallenge();
    }
  }, [timeRemaining]);

  const endChallenge = (success: boolean) => {
    if (success) {
      const earnedScore = challenge?.bounty || 0;
      setCollaborationScore(prev => prev + earnedScore);
      addMessage('system', `🎉 Challenge Complete! +${earnedScore} points`, 'achievement');
      onLog('success', `🏆 Earned ${earnedScore} points!`);
    } else {
      addMessage('system', '⏰ Time\'s up! Better luck next time.', 'system');
      onLog('warning', '⏰ Challenge expired');
    }
    setChallenge(null);
    setTimeRemaining(null);
  };

  const addMessage = (sender: string, message: string, type: 'chat' | 'system' | 'hint' | 'achievement') => {
    setMessages(prev => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender,
        message,
        timestamp: Date.now(),
        type
      }
    ].slice(-50)); // Keep last 50 messages
  };

  const submitSolution = () => {
    if (!challenge) return;

    // Simulate testing
    onLog('info', '🧪 Simulated test run (the result is random, your code is not executed)...');
    
    setTimeout(() => {
      const success = Math.random() > 0.3;
      
      if (success) {
        endChallenge(true);
        
        // Award points to all participants
        setParticipants(prev =>
          prev.map(p => ({ ...p, score: p.score + 50 }))
        );
      } else {
        addMessage('system', '❌ Simulated test run failed. The result is random, try submitting again.', 'system');
        onLog('warning', '❌ Simulated test run failed (random outcome)');
      }
    }, 1500);
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy': return 'text-s-ok bg-s-ok/10';
      case 'medium': return 'text-s-warn bg-s-warn/10';
      case 'hard': return 'text-s-warn bg-s-warn/10';
      case 'insane': return 'text-s-err bg-s-err/10';
      default: return 'text-s-muted bg-s-raised';
    }
  };

  const getRankBadge = (rank: string) => {
    const badges = {
      novice: '🌱',
      intermediate: '⚡',
      expert: '🔥',
      master: '👑'
    };
    return badges[rank as keyof typeof badges] || '🌱';
  };

  return (
    <div className="bg-s-panel h-full flex flex-col">
      {/* Header */}
      <div className="bg-s-panel p-4 text-s-text">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Users className="w-6 h-6" />
            <h3 className="font-semibold text-[15px]">Collaborative Arena</h3>
            <span className="px-2 py-0.5 text-xs bg-s-warn/10 text-s-warn rounded border border-s-warn/30">
              Concept Demo
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 bg-s-raised rounded-full text-sm">
              <Trophy className="w-4 h-4 inline mr-1" />
              {collaborationScore} pts
            </div>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center space-x-4 text-sm">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={competitiveMode}
              onChange={(e) => setCompetitiveMode(e.target.checked)}
              className="rounded"
            />
            <span>⚔️ Competitive Mode</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showChat}
              onChange={(e) => setShowChat(e.target.checked)}
              className="rounded"
            />
            <span>💬 Show Chat</span>
          </label>
        </div>
      </div>

      {/* Active Challenge Banner */}
      {challenge && (
        <div className="bg-s-panel p-4 border-b border-s-warn/30">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-s-text">{challenge.title}</h4>
              <p className="text-xs text-s-warn">{challenge.description}</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-semibold text-s-text">
                <Timer className="w-5 h-5 inline mr-1" />
                {Math.floor((timeRemaining || 0) / 60)}:{String((timeRemaining || 0) % 60).padStart(2, '0')}
              </div>
              <div className="text-xs text-s-warn">
                🏆 {challenge.bounty} points
              </div>
            </div>
          </div>
          <button
            onClick={submitSolution}
            className="bg-s-accent text-s-accent-ink mt-3 w-full px-4 py-2 rounded-lg font-medium transition-all"
          >
            <Rocket className="w-4 h-4 inline mr-2" />
            Submit Solution
          </button>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {/* Participants Panel */}
        <div className="w-64 border-r border-s-accent/30 bg-s-raised overflow-y-auto">
          <div className="p-4">
            <h4 className="text-[14px] font-semibold mb-3 flex items-center">
              <Users className="w-4 h-4 mr-2" />
              Active Coders ({participants.length})
            </h4>

            <div className="space-y-2 mb-4">
              {participants.map((participant) => (
                <div
                  key={participant.id}
                  className="p-3 rounded-lg bg-s-panel border border-s-line"
                  style={{ borderLeft: `4px solid ${participant.color}` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{participant.avatar}</span>
                      <div>
                        <div className="font-semibold text-sm">{participant.name}</div>
                        <div className="text-xs text-s-muted flex items-center space-x-1">
                          <span>{getRankBadge(participant.rank)}</span>
                          <span>{participant.rank}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-s-muted">
                      {participant.status === 'typing' ? '✍️ typing...' : 
                       participant.status === 'thinking' ? '🤔 thinking...' : '💤 idle'}
                    </span>
                    <span className="font-semibold text-s-accent">
                      <Star className="w-3 h-3 inline" /> {participant.score}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Spawn AI Helpers */}
            <div className="space-y-2">
              <h5 className="text-[14px] font-semibold text-s-muted mb-2">
                ✨ Summon AI Helpers
              </h5>
              <button
                onClick={() => spawnAIAssistant('copilot')}
                disabled={aiAssistants.some(ai => ai.name.includes('CodePilot'))}
                className="w-full px-3 py-2 bg-s-accent-soft text-s-accent rounded-lg text-xs font-medium hover:bg-s-raised transition-all disabled:opacity-50"
              >
                🤖 Code Copilot
              </button>
              <button
                onClick={() => spawnAIAssistant('mentor')}
                disabled={aiAssistants.some(ai => ai.name.includes('Professor'))}
                className="w-full px-3 py-2 bg-s-ok/10 text-s-ok rounded-lg text-xs font-medium hover:bg-s-ok/20 transition-all disabled:opacity-50"
              >
                👨‍🏫 AI Mentor
              </button>
              <button
                onClick={() => spawnAIAssistant('critic')}
                disabled={aiAssistants.some(ai => ai.name.includes('Auditor'))}
                className="w-full px-3 py-2 bg-s-err/10 text-s-err rounded-lg text-xs font-medium hover:bg-s-err/20 transition-all disabled:opacity-50"
              >
                🔍 Security Critic
              </button>
            </div>
          </div>
        </div>

        {/* Chat/Activity Feed */}
        {showChat && (
          <div className="flex-1 flex flex-col">
            {/* Challenges */}
            {!challenge && (
              <div className="bg-s-panel p-4 border-b border-s-accent/30">
                <h4 className="text-[14px] font-semibold mb-3 flex items-center">
                  <Target className="w-4 h-4 mr-2" />
                  Available Challenges
                </h4>
                <div className="space-y-2">
                  {challenges.map((ch) => (
                    <button
                      key={ch.id}
                      onClick={() => startChallenge(ch.id)}
                      className="w-full p-3 bg-s-panel rounded-lg text-left transition-all border border-s-accent/30"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-sm">{ch.title}</span>
                        <span className={`px-2 py-1 text-xs rounded-full ${getDifficultyColor(ch.difficulty)}`}>
                          {ch.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-s-muted mb-2">{ch.description}</p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-s-muted">
                          <Timer className="w-3 h-3 inline" /> {ch.timeLimit}s
                        </span>
                        <span className="text-s-warn font-semibold">
                          <Trophy className="w-3 h-3 inline" /> {ch.bounty} pts
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-lg ${
                    msg.type === 'system'
                      ? 'bg-s-accent-soft text-s-accent'
                      : msg.type === 'achievement'
                      ? 'bg-s-ok/10 text-s-ok'
                      : msg.type === 'hint'
                      ? 'bg-s-warn/10 text-s-warn'
                      : 'bg-s-panel text-s-text'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    <span className="font-semibold text-sm">{msg.sender}:</span>
                    <span className="text-sm flex-1">{msg.message}</span>
                  </div>
                  <div className="text-xs text-s-muted mt-1">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-s-accent/30 bg-s-panel">
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Send a message..."
                  className="flex-1 px-4 py-2 border border-s-line rounded-lg bg-s-panel text-s-text"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && e.currentTarget.value) {
                      addMessage('You', e.currentTarget.value, 'chat');
                      e.currentTarget.value = '';
                    }
                  }}
                />
                <button className="bg-s-accent text-s-accent-ink px-4 py-2 rounded-lg hover:bg-s-accent/90 transition-all">
                  <MessageSquare className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Leaderboard Footer */}
      <div className="bg-s-panel p-3 border-t border-s-accent/30">
        <div className="flex items-center justify-between text-xs">
          <span className="text-s-muted">
            🎯 {participants.length} active • {messages.filter(m => m.type === 'chat').length} messages
          </span>
          <span className="text-s-muted flex items-center space-x-1">
            <TrendingUp className="w-3 h-3" />
            <span>Collaboration Score: {collaborationScore}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
