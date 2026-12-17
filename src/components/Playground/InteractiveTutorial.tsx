/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Code is poetry written for machines 📝
 */

import { useState, useEffect } from 'react';
import { CheckCircle, Circle, ChevronRight, ChevronLeft, Lightbulb, Target, Code2 } from 'lucide-react';

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  code: string;
  language: string;
  explanation: string;
  hints?: string[];
  challenge?: {
    task: string;
    solution: string;
    validation?: (code: string) => boolean;
  };
  checkpoints?: {
    label: string;
    check: (code: string) => boolean;
  }[];
}

interface InteractiveTutorialProps {
  steps: TutorialStep[];
  currentCode: string;
  onCodeChange: (code: string) => void;
  onStepChange: (stepIndex: number) => void;
  onComplete?: () => void;
}

export default function InteractiveTutorial({
  steps,
  currentCode,
  onCodeChange,
  onStepChange,
  onComplete
}: InteractiveTutorialProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [showHints, setShowHints] = useState(false);
  const [showExplanation] = useState(true);
  const [checkpointsPassed, setCheckpointsPassed] = useState<Set<string>>(new Set());

  const currentStep = steps[currentStepIndex];
  const isLastStep = currentStepIndex === steps.length - 1;
  const isFirstStep = currentStepIndex === 0;

  useEffect(() => {
    // Validate checkpoints
    if (currentStep.checkpoints) {
      const passed = new Set<string>();
      currentStep.checkpoints.forEach((checkpoint) => {
        if (checkpoint.check(currentCode)) {
          passed.add(checkpoint.label);
        }
      });
      setCheckpointsPassed(passed);
    }
  }, [currentCode, currentStep]);

  const handleNextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCompletedSteps(prev => new Set(prev).add(currentStepIndex));
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      onStepChange(nextIndex);
      onCodeChange(steps[nextIndex].code);
      setShowHints(false);
    } else if (isLastStep && onComplete) {
      setCompletedSteps(prev => new Set(prev).add(currentStepIndex));
      onComplete();
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      onStepChange(prevIndex);
      onCodeChange(steps[prevIndex].code);
      setShowHints(false);
    }
  };

  const handleLoadStepCode = () => {
    onCodeChange(currentStep.code);
  };

  const allCheckpointsPassed = currentStep.checkpoints 
    ? currentStep.checkpoints.every(cp => checkpointsPassed.has(cp.label))
    : true;

  return (
    <div className="flex flex-col h-full bg-s-panel border-l border-s-line">
      {/* Header */}
      <div className="flex-none px-6 py-4 border-b border-s-line">
        <h2 className="text-[17px] font-semibold text-s-text mb-2">
          Interactive Tutorial
        </h2>
        <div className="flex items-center gap-2">
          {steps.map((step, idx) => (
            <button
              key={step.id}
              onClick={() => {
                if (completedSteps.has(idx) || idx === currentStepIndex) {
                  setCurrentStepIndex(idx);
                  onStepChange(idx);
                  onCodeChange(steps[idx].code);
                }
              }}
              disabled={!completedSteps.has(idx) && idx !== currentStepIndex}
              className={`
                flex items-center justify-center w-8 h-8 rounded-full text-xs font-medium
                transition-all
                ${idx === currentStepIndex 
                  ? 'bg-s-accent text-s-accent-ink ring-2 ring-s-accent' 
                  : completedSteps.has(idx)
                    ? 'bg-s-ok/10 text-s-ok hover:bg-s-ok/20'
                    : 'bg-s-raised text-s-muted cursor-not-allowed'
                }
              `}
            >
              {completedSteps.has(idx) ? <CheckCircle className="w-4 h-4" /> : idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
        {/* Step Title & Description */}
        <div>
          <h3 className="text-[15px] font-semibold text-s-text mb-2">
            Step {currentStepIndex + 1}: {currentStep.title}
          </h3>
          <p className="text-s-muted">
            {currentStep.description}
          </p>
        </div>

        {/* Checkpoints */}
        {currentStep.checkpoints && currentStep.checkpoints.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-s-muted">
              <Target className="w-4 h-4" />
              <span>Learning Objectives</span>
            </div>
            <div className="space-y-2">
              {currentStep.checkpoints.map((checkpoint, idx) => (
                <div
                  key={idx}
                  className={`
                    flex items-start gap-3 p-3 rounded-lg border
                    ${checkpointsPassed.has(checkpoint.label)
                      ? 'bg-s-ok/10 border-s-ok/30'
                      : 'bg-s-raised border-s-line'
                    }
                  `}
                >
                  {checkpointsPassed.has(checkpoint.label) ? (
                    <CheckCircle className="w-5 h-5 text-s-ok flex-shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-s-faint flex-shrink-0 mt-0.5" />
                  )}
                  <span className={`
                    text-sm
                    ${checkpointsPassed.has(checkpoint.label)
                      ? 'text-s-ok'
                      : 'text-s-muted'
                    }
                  `}>
                    {checkpoint.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Explanation */}
        {showExplanation && (
          <div className="bg-s-accent-soft border border-s-accent/30 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-s-accent flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-s-text mb-2">
                  What's Happening?
                </h4>
                <div className="text-sm text-s-text prose prose-sm prose-invert">
                  {currentStep.explanation}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Challenge */}
        {currentStep.challenge && (
          <div className="bg-s-accent-soft border border-s-accent/30 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Code2 className="w-5 h-5 text-s-accent flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-s-text mb-2">
                  Challenge: Now You Try!
                </h4>
                <p className="text-sm text-s-text mb-3">
                  {currentStep.challenge.task}
                </p>
                {showHints && currentStep.hints && (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs font-medium text-s-muted">
                      Hints:
                    </p>
                    {currentStep.hints.map((hint, idx) => (
                      <p key={idx} className="text-sm text-s-muted pl-4 border-l-2 border-s-accent/30">
                        {hint}
                      </p>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => setShowHints(!showHints)}
                  className="mt-3 text-sm text-s-accent hover:text-s-accent"
                >
                  {showHints ? 'Hide' : 'Show'} Hints
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Load Code Button */}
        <button
          onClick={handleLoadStepCode}
          className="w-full py-2 px-4 bg-s-raised hover:bg-s-line text-s-muted rounded-lg text-sm font-medium transition-colors"
        >
          Load Step Code
        </button>
      </div>

      {/* Footer Navigation */}
      <div className="flex-none px-6 py-4 border-t border-s-line">
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevStep}
            disabled={isFirstStep}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-s-muted hover:bg-s-raised rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="text-sm text-s-muted">
            {currentStepIndex + 1} / {steps.length}
          </div>

          <button
            onClick={handleNextStep}
            disabled={!allCheckpointsPassed}
            className="bg-s-accent text-s-accent-ink flex items-center gap-2 px-4 py-2 text-sm font-medium hover:bg-s-accent/90 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLastStep ? 'Complete' : 'Next'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
