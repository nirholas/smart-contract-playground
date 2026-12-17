/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Every line of code is a step toward something amazing ✨
 */

import { useState } from 'react';
import { BookOpen, Code2, Lightbulb, Trophy, Star, Clock } from 'lucide-react';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface LevelInfo {
  level: DifficultyLevel;
  title: string;
  description: string;
  estimatedTime: string;
  prerequisites?: string[];
  topics: string[];
  unlocked: boolean;
}

interface ProgressiveLevelsProps {
  levels: LevelInfo[];
  currentLevel: DifficultyLevel;
  onLevelChange: (level: DifficultyLevel) => void;
  userProgress?: {
    completedLevels: DifficultyLevel[];
    currentStreak: number;
    totalPoints: number;
  };
}

export default function ProgressiveLevels({
  levels,
  currentLevel,
  onLevelChange,
  userProgress
}: ProgressiveLevelsProps) {
  const [expandedLevel, setExpandedLevel] = useState<DifficultyLevel | null>(currentLevel);

  const levelColors: Record<DifficultyLevel, { bg: string; border: string; text: string; badge: string }> = {
    beginner: {
      bg: 'bg-s-ok/10',
      border: 'border-s-ok/30',
      text: 'text-s-ok',
      badge: 'bg-s-ok/10 text-s-ok'
    },
    intermediate: {
      bg: 'bg-s-accent-soft',
      border: 'border-s-accent/30',
      text: 'text-s-muted',
      badge: 'bg-s-accent-soft text-s-accent'
    },
    advanced: {
      bg: 'bg-s-accent-soft',
      border: 'border-s-accent/30',
      text: 'text-s-muted',
      badge: 'bg-s-accent-soft text-s-accent'
    },
    expert: {
      bg: 'bg-s-warn/10',
      border: 'border-s-warn/30',
      text: 'text-s-warn',
      badge: 'bg-s-warn/10 text-s-warn'
    }
  };

  const getLevelIcon = (level: DifficultyLevel) => {
    switch (level) {
      case 'beginner':
        return <BookOpen className="w-5 h-5" />;
      case 'intermediate':
        return <Code2 className="w-5 h-5" />;
      case 'advanced':
        return <Lightbulb className="w-5 h-5" />;
      case 'expert':
        return <Trophy className="w-5 h-5" />;
    }
  };

  const isLevelCompleted = (level: DifficultyLevel) => {
    return userProgress?.completedLevels.includes(level) || false;
  };

  return (
    <div className="space-y-4">
      {/* Progress Header */}
      {userProgress && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-s-panel p-4 rounded-lg border border-s-accent/30">
            <div className="flex items-center gap-2 mb-1">
              <Trophy className="w-4 h-4 text-s-accent" />
              <span className="text-xs font-medium text-s-muted">Points</span>
            </div>
            <p className="text-2xl font-semibold text-s-text">
              {userProgress.totalPoints}
            </p>
          </div>

          <div className="bg-s-panel p-4 rounded-lg border border-s-warn/30">
            <div className="flex items-center gap-2 mb-1">
              <Star className="w-4 h-4 text-s-warn" />
              <span className="text-xs font-medium text-s-warn">Streak</span>
            </div>
            <p className="text-2xl font-semibold text-s-text">
              {userProgress.currentStreak} days
            </p>
          </div>

          <div className="bg-s-panel p-4 rounded-lg border border-s-ok/30">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-4 h-4 text-s-ok" />
              <span className="text-xs font-medium text-s-ok">Completed</span>
            </div>
            <p className="text-2xl font-semibold text-s-text">
              {userProgress.completedLevels.length}/{levels.length}
            </p>
          </div>
        </div>
      )}

      {/* Level Cards */}
      <div className="space-y-3">
        {levels.map((levelInfo) => {
          const colors = levelColors[levelInfo.level];
          const isCompleted = isLevelCompleted(levelInfo.level);
          const isCurrent = currentLevel === levelInfo.level;
          const isExpanded = expandedLevel === levelInfo.level;

          return (
            <div
              key={levelInfo.level}
              className={`
                border-2 rounded-lg overflow-hidden transition-all
                ${isCurrent ? colors.border + ' shadow-lg' : 'border-s-line'}
                ${!levelInfo.unlocked ? 'opacity-60' : ''}
              `}
            >
              {/* Header */}
              <button
                onClick={() => {
                  if (levelInfo.unlocked) {
                    setExpandedLevel(isExpanded ? null : levelInfo.level);
                  }
                }}
                disabled={!levelInfo.unlocked}
                className={`
                  w-full px-4 py-3 flex items-center justify-between
                  ${isCurrent ? colors.bg : 'bg-s-panel'}
                  hover:bg-s-raised transition-colors disabled:cursor-not-allowed
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${colors.badge}`}>
                    {getLevelIcon(levelInfo.level)}
                  </div>

                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <h3 className={`font-semibold ${isCurrent ? colors.text : 'text-s-text'}`}>
                        {levelInfo.title}
                      </h3>
                      {isCompleted && (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-s-ok/10 text-s-ok text-xs font-medium rounded">
                          <Trophy className="w-3 h-3" />
                          Completed
                        </span>
                      )}
                      {isCurrent && !isCompleted && (
                        <span className="px-2 py-0.5 bg-s-accent-soft text-s-accent text-xs font-medium rounded">
                          In Progress
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-s-muted">
                      {levelInfo.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 text-sm text-s-muted">
                    <Clock className="w-4 h-4" />
                    {levelInfo.estimatedTime}
                  </div>
                </div>
              </button>

              {/* Expanded Content */}
              {isExpanded && levelInfo.unlocked && (
                <div className="px-4 py-3 border-t border-s-line bg-s-raised">
                  <div className="space-y-3">
                    {/* Topics */}
                    <div>
                      <h4 className="text-[14px] font-medium text-s-text mb-2">
                        What you'll learn:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {levelInfo.topics.map((topic, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-s-panel border border-s-line text-xs text-s-muted rounded"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Prerequisites */}
                    {levelInfo.prerequisites && levelInfo.prerequisites.length > 0 && (
                      <div>
                        <h4 className="text-[14px] font-medium text-s-text mb-2">
                          Prerequisites:
                        </h4>
                        <ul className="space-y-1">
                          {levelInfo.prerequisites.map((prereq, idx) => (
                            <li key={idx} className="text-sm text-s-muted flex items-center gap-2">
                              <span className="w-1 h-1 bg-s-line-strong rounded-full" />
                              {prereq}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Action Button */}
                    {!isCurrent && (
                      <button
                        onClick={() => onLevelChange(levelInfo.level)}
                        className="bg-s-accent text-s-accent-ink w-full py-2 px-4 hover:bg-s-accent/90 font-medium rounded-lg transition-colors"
                      >
                        {isCompleted ? 'Review Level' : 'Start Learning'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
