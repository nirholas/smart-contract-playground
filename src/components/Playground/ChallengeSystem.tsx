/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Innovation starts with a single keystroke ⌨️
 */

import { useState } from 'react';
import { Code2, Trophy, Target, AlertCircle, CheckCircle, Play, RotateCcw, Circle } from 'lucide-react';

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  initialCode: string;
  solution: string;
  tests: {
    id: string;
    description: string;
    validate: (code: string) => boolean;
  }[];
  hints?: string[];
}

interface ChallengeSystemProps {
  challenge: Challenge;
  currentCode: string;
  onCodeChange: (code: string) => void;
  onComplete?: (points: number) => void;
}

export default function ChallengeSystem({
  challenge,
  currentCode,
  onCodeChange,
  onComplete
}: ChallengeSystemProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<Map<string, boolean>>(new Map());
  const [showHints, setShowHints] = useState(false);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const difficultyColors = {
    easy: 'text-s-ok bg-s-ok/10',
    medium: 'text-s-warn bg-s-warn/10',
    hard: 'text-s-err bg-s-err/10'
  };

  const runTests = () => {
    setIsRunning(true);
    setAttempts(prev => prev + 1);

    // Simulate test execution delay
    setTimeout(() => {
      const results = new Map<string, boolean>();
      let allPassed = true;

      challenge.tests.forEach(test => {
        try {
          const passed = test.validate(currentCode);
          results.set(test.id, passed);
          if (!passed) allPassed = false;
        } catch {
          results.set(test.id, false);
          allPassed = false;
        }
      });

      setTestResults(results);
      setIsRunning(false);

      if (allPassed && onComplete) {
        // Calculate points based on attempts and hints used
        const pointPenalty = (attempts * 5) + (hintsRevealed * 10);
        const finalPoints = Math.max(challenge.points - pointPenalty, Math.floor(challenge.points * 0.5));
        onComplete(finalPoints);
      }
    }, 1000);
  };

  const resetChallenge = () => {
    onCodeChange(challenge.initialCode);
    setTestResults(new Map());
    setAttempts(0);
    setHintsRevealed(0);
    setShowHints(false);
  };

  const revealNextHint = () => {
    if (challenge.hints && hintsRevealed < challenge.hints.length) {
      setHintsRevealed(prev => prev + 1);
      setShowHints(true);
    }
  };

  const showSolution = () => {
    onCodeChange(challenge.solution);
    setAttempts(prev => prev + 1);
  };

  const allTestsPassed = testResults.size > 0 && 
    Array.from(testResults.values()).every(result => result);

  const testsPassed = Array.from(testResults.values()).filter(r => r).length;
  const totalTests = challenge.tests.length;

  return (
    <div className="flex flex-col h-full bg-s-panel border-l border-s-line">
      {/* Header */}
      <div className="flex-none px-6 py-4 border-b border-s-line">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="text-[17px] font-semibold text-s-text mb-1">
              {challenge.title}
            </h2>
            <p className="text-sm text-s-muted">
              {challenge.description}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${difficultyColors[challenge.difficulty]}`}>
              {challenge.difficulty.toUpperCase()}
            </span>
            <div className="flex items-center gap-1 px-3 py-1 bg-s-warn/10 text-s-warn rounded-full text-xs font-medium">
              <Trophy className="w-3 h-3" />
              {challenge.points} pts
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-s-muted">
          <span>Attempts: {attempts}</span>
          {challenge.hints && (
            <span>Hints used: {hintsRevealed}/{challenge.hints.length}</span>
          )}
          {testResults.size > 0 && (
            <span className={allTestsPassed ? 'text-s-ok' : 'text-s-muted'}>
              Tests: {testsPassed}/{totalTests}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {/* Success Message */}
        {allTestsPassed && (
          <div className="bg-s-ok/10 border border-s-ok/30 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-s-ok flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-s-text mb-1">
                  Challenge Complete! 🎉
                </h4>
                <p className="text-sm text-s-ok">
                  You've successfully completed this challenge!
                  {attempts > 1 && ` (${attempts} attempts)`}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Test Results */}
        {testResults.size > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-s-muted">
              <Target className="w-4 h-4" />
              <span>Test Results</span>
            </div>
            <div className="space-y-2">
              {challenge.tests.map((test) => {
                const passed = testResults.get(test.id);
                return (
                  <div
                    key={test.id}
                    className={`
                      flex items-start gap-3 p-3 rounded-lg border
                      ${passed
                        ? 'bg-s-ok/10 border-s-ok/30'
                        : passed === false
                          ? 'bg-s-err/10 border-s-err/30'
                          : 'bg-s-raised border-s-line'
                      }
                    `}
                  >
                    {passed ? (
                      <CheckCircle className="w-5 h-5 text-s-ok flex-shrink-0 mt-0.5" />
                    ) : passed === false ? (
                      <AlertCircle className="w-5 h-5 text-s-err flex-shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-s-faint flex-shrink-0 mt-0.5" />
                    )}
                    <span className={`
                      text-sm
                      ${passed
                        ? 'text-s-ok'
                        : passed === false
                          ? 'text-s-err'
                          : 'text-s-muted'
                      }
                    `}>
                      {test.description}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Hints */}
        {challenge.hints && challenge.hints.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-s-muted">
                <Code2 className="w-4 h-4" />
                <span>Hints</span>
              </div>
              {hintsRevealed < challenge.hints.length && (
                <button
                  onClick={revealNextHint}
                  className="text-sm text-s-accent hover:text-s-accent"
                >
                  Reveal Next Hint (-10 pts)
                </button>
              )}
            </div>

            {showHints && hintsRevealed > 0 && (
              <div className="space-y-2">
                {challenge.hints.slice(0, hintsRevealed).map((hint, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-s-accent-soft border border-s-accent/30 rounded-lg"
                  >
                    <p className="text-sm text-s-text">
                      <strong>Hint {idx + 1}:</strong> {hint}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex-none px-6 py-4 border-t border-s-line">
        <div className="flex items-center gap-3">
          <button
            onClick={runTests}
            disabled={isRunning}
            className="bg-s-accent text-s-accent-ink flex-1 flex items-center justify-center gap-2 py-2 px-4 hover:bg-s-accent/90 font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isRunning ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Running Tests...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Run Tests
              </>
            )}
          </button>

          <button
            onClick={resetChallenge}
            className="p-2 text-s-muted hover:bg-s-raised rounded-lg transition-colors"
            title="Reset challenge"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={showSolution}
          className="w-full mt-2 py-2 text-sm text-s-muted hover:text-s-text transition-colors"
        >
          Show Solution (forfeit points)
        </button>
      </div>
    </div>
  );
}
