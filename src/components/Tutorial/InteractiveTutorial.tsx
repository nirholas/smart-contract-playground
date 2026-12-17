/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Every line of code is a step toward something amazing ✨
 */

import { defineStudioThemes, studioTheme } from '@/studio/monacoTheme';
import { useState, useRef, useEffect, useEffectEvent } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import {
  Play,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Circle,
  Copy,
  Check,
  Eye,
  Code,
  BookOpen,
  Lightbulb,
  Target,
  Zap,
  RefreshCw,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';
import type { MonacoEditor } from '@/types/monaco';
import { 
  getProgress, 
  saveProgress, 
  clearProgress, 
  type TutorialProgress 
} from '@/utils/tutorialProgress';

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  explanation?: string;
  code: Record<string, string>; // language -> code
  expectedOutput?: string;
  hints?: string[];
  challenge?: {
    prompt: string;
    solution: string;
    hints: string[];
  };
}

export interface Tutorial {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  prerequisites?: string[];
  steps: TutorialStep[];
  languages: string[]; // ['solidity', 'typescript', 'react', 'vue']
}

interface CodeAnnotation {
  lineNumber: number;
  type: 'info' | 'tip' | 'warning';
  message: string;
}

interface InteractiveTutorialProps {
  tutorial: Tutorial;
  onComplete?: () => void;
}

export default function InteractiveTutorial({ tutorial, onComplete }: InteractiveTutorialProps) {
  const { mode } = useThemeStore();
  const [progressState, setProgressState] = useState<TutorialProgress>(() => getProgress(tutorial.id));
  const [currentStepIndex, setCurrentStepIndex] = useState(() => progressState.currentStepIndex ?? 0);
  const [activeLanguage, setActiveLanguage] = useState(() => progressState.activeLanguage || tutorial.languages[0]);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(
    () => new Set(progressState.completedStepIds)
  );
  const [showHints, setShowHints] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'split' | 'code' | 'preview'>('split');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [annotations, setAnnotations] = useState<CodeAnnotation[]>([]);
  
  const editorRef = useRef<MonacoEditor | null>(null);
  const currentStep = tutorial.steps[currentStepIndex];

  const resetStepProgress = useEffectEvent(() => {
    persistProgress(p => ({ ...p, currentStepIndex: 0 }));
  });
  useEffect(() => {
    if (currentStepIndex >= tutorial.steps.length) {
      setCurrentStepIndex(0);
      resetStepProgress();
    }
  }, [tutorial.steps.length, currentStepIndex]);

  const persistProgress = (updater: (prev: TutorialProgress) => TutorialProgress) => {
    setProgressState(prev => {
      const next = updater(prev);
      return saveProgress(tutorial.id, next);
    });
  };

  useEffect(() => {
    // Load step code when step or language changes (with snapshots)
    if (currentStep && currentStep.code[activeLanguage]) {
      const snapshot = progressState.codeSnapshots?.[currentStep.id]?.[activeLanguage];
      const nextCode = snapshot ?? currentStep.code[activeLanguage];

      setCode(nextCode);
      setOutput('');
      setShowHints(false);
      setShowChallenge(false);
      setShowSolution(false);
      
      // Generate annotations for the code
      generateAnnotations(nextCode);
    }
  }, [currentStepIndex, activeLanguage, progressState.codeSnapshots, currentStep]);

  const generateAnnotations = (codeContent: string) => {
    // Parse code and generate inline annotations
    const lines = codeContent.split('\n');
    const newAnnotations: CodeAnnotation[] = [];
    
    lines.forEach((line, index) => {
      // Detect important patterns and add annotations
      if (line.includes('contract ')) {
        newAnnotations.push({
          lineNumber: index + 1,
          type: 'info',
          message: 'Contract declaration - defines a new smart contract'
        });
      }
      if (line.includes('function ')) {
        newAnnotations.push({
          lineNumber: index + 1,
          type: 'info',
          message: 'Function definition - encapsulates reusable logic'
        });
      }
      if (line.includes('event ')) {
        newAnnotations.push({
          lineNumber: index + 1,
          type: 'tip',
          message: 'Event - logs data to the blockchain for tracking'
        });
      }
      if (line.includes('require(')) {
        newAnnotations.push({
          lineNumber: index + 1,
          type: 'warning',
          message: 'Validation check - reverts transaction if condition fails'
        });
      }
    });
    
    setAnnotations(newAnnotations);
  };

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Add inline decorations for annotations
    if (annotations.length > 0 && monaco) {
      const decorations = annotations.map(ann => ({
        range: new monaco.Range(ann.lineNumber, 1, ann.lineNumber, 1),
        options: {
          isWholeLine: false,
          glyphMarginClassName: `annotation-glyph-${ann.type}`,
          glyphMarginHoverMessage: { value: ann.message }
        }
      }));
      editor.deltaDecorations([], decorations);
    }
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput('Executing code...\n');
    
    // Simulate code execution
    setTimeout(() => {
      if (currentStep.expectedOutput) {
        setOutput(currentStep.expectedOutput);
        
        // Mark step as completed
        setCompletedSteps(prev => {
          const next = new Set(prev).add(currentStep.id);
          persistProgress(p => ({
            ...p,
            completedStepIds: Array.from(next)
          }));
          return next;
        });
        if (currentStepIndex === tutorial.steps.length - 1) {
          persistProgress(p => ({ ...p, completedAt: new Date().toISOString() }));
        }
      } else {
        setOutput('✓ Code executed successfully!\n\nCheck the preview panel for results.');
      }
      setIsRunning(false);
    }, 1500);
  };

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNextStep = () => {
    if (currentStepIndex < tutorial.steps.length - 1) {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      persistProgress(p => ({ ...p, currentStepIndex: nextIndex }));
    } else if (onComplete) {
      persistProgress(p => ({
        ...p,
        completedStepIds: Array.from(new Set([...completedSteps, currentStep.id])),
        completedAt: new Date().toISOString()
      }));
      onComplete();
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      persistProgress(p => ({ ...p, currentStepIndex: prevIndex }));
    }
  };

  const handleResetCode = () => {
    setCode(currentStep.code[activeLanguage]);
    setOutput('');
  };

  const handleShowSolution = () => {
    if (currentStep.challenge && currentStep.challenge.solution) {
      setCode(currentStep.challenge.solution);
      setShowSolution(true);
      // Persist the learner's updated code snapshot
      persistProgress(prev => {
        const snapshots = prev.codeSnapshots ?? {};
        const stepSnap = snapshots[currentStep.id] || {};
        const updatedSnapshots = {
          ...snapshots,
          [currentStep.id]: { ...stepSnap, [activeLanguage]: currentStep.challenge?.solution || '' }
        };
        return { ...prev, codeSnapshots: updatedSnapshots };
      });
    }
  };

  const getLanguageIcon = (lang: string) => {
    switch (lang) {
      case 'solidity': return '⚡';
      case 'typescript': return 'TS';
      case 'javascript': return 'JS';
      case 'react': return '⚛️';
      case 'vue': return 'V';
      default: return '📄';
    }
  };

  const progressPercentage = ((currentStepIndex + 1) / tutorial.steps.length) * 100;
  const isLastStep = currentStepIndex === tutorial.steps.length - 1;

  const handleLanguageChange = (lang: string) => {
    setActiveLanguage(lang);
    persistProgress(p => ({ ...p, activeLanguage: lang }));
  };

  const handleCodeChange = (value: string) => {
    const nextValue = value || '';
    setCode(nextValue);
    persistProgress(prev => {
      const snapshots = prev.codeSnapshots ?? {};
      const stepSnap = snapshots[currentStep.id] || {};
      const updatedSnapshots = {
        ...snapshots,
        [currentStep.id]: { ...stepSnap, [activeLanguage]: nextValue }
      };
      return { ...prev, codeSnapshots: updatedSnapshots };
    });
  };

  const handleResetProgress = () => {
    clearProgress(tutorial.id);
    const fresh = getProgress(tutorial.id);
    setProgressState(fresh);
    setCompletedSteps(new Set());
    setCurrentStepIndex(0);
    setActiveLanguage(tutorial.languages[0]);
    setCode(tutorial.steps[0].code[tutorial.languages[0]]);
    setOutput('');
    setShowHints(false);
    setShowChallenge(false);
    setShowSolution(false);
  };

  return (
    <div className={`flex flex-col h-screen ${isFullscreen ? 'fixed inset-0 z-50 bg-s-panel' : ''}`}>
      {/* Header */}
      <div className="border-b border-s-line bg-s-panel">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-[28px] tracking-tight font-semibold text-s-text">{tutorial.title}</h1>
              <p className="text-sm text-s-muted mt-1">{tutorial.description}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm">
                <span className="px-3 py-1 rounded-full bg-s-accent-soft text-s-accent">
                  {tutorial.difficulty}
                </span>
                <span className="text-s-muted">
                  ⏱️ {tutorial.estimatedTime}
                </span>
                {progressState.completedAt && (
                  <span className="text-s-ok font-medium">
                    Completed
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleResetProgress}
                  className="p-2 hover:bg-s-raised rounded text-sm"
                >
                  Reset Progress
                </button>
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 hover:bg-s-raised rounded"
                >
                  {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="flex items-center space-x-4">
            <div className="flex-1 bg-s-raised rounded-full h-2">
              <div
                className="bg-s-accent h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <span className="text-sm text-s-muted whitespace-nowrap">
              Step {currentStepIndex + 1} of {tutorial.steps.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Step Info */}
        <div className="w-80 border-r border-s-line bg-s-raised overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <BookOpen className="w-5 h-5 text-s-accent" />
              <h2 className="text-[15px] font-semibold text-s-text">
                {currentStep.title}
              </h2>
            </div>
            
            <p className="text-s-muted mb-6 leading-relaxed">
              {currentStep.description}
            </p>

            {currentStep.explanation && (
              <div className="mb-6 p-4 bg-s-accent-soft border border-s-accent/30 rounded-lg">
                <div className="flex items-start space-x-2">
                  <Lightbulb className="w-5 h-5 text-s-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-s-text mb-2">
                      Understanding the Code
                    </h3>
                    <p className="text-sm text-s-text leading-relaxed">
                      {currentStep.explanation}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Hints Section */}
            {currentStep.hints && currentStep.hints.length > 0 && (
              <div className="mb-6">
                <button
                  onClick={() => setShowHints(!showHints)}
                  className="flex items-center space-x-2 text-s-warn hover:text-s-warn mb-2"
                >
                  <Target className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {showHints ? 'Hide' : 'Show'} Hints ({currentStep.hints.length})
                  </span>
                </button>
                {showHints && (
                  <div className="space-y-2">
                    {currentStep.hints.map((hint, index) => (
                      <div
                        key={index}
                        className="p-3 bg-s-warn/10 border border-s-warn/30 rounded text-sm text-s-warn"
                      >
                        💡 {hint}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Challenge Section */}
            {currentStep.challenge && (
              <div className="mb-6">
                <button
                  onClick={() => setShowChallenge(!showChallenge)}
                  className="flex items-center space-x-2 text-s-ok hover:text-s-ok mb-2"
                >
                  <Zap className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {showChallenge ? 'Hide' : 'Show'} Challenge
                  </span>
                </button>
                {showChallenge && (
                  <div className="p-4 bg-s-ok/10 border border-s-ok/30 rounded-lg">
                    <h4 className="font-semibold text-s-text mb-2">
                      Now You Try! 🎯
                    </h4>
                    <p className="text-sm text-s-text mb-3">
                      {currentStep.challenge.prompt}
                    </p>
                    <button
                      onClick={handleShowSolution}
                      className="text-xs text-s-ok hover:text-s-ok underline"
                    >
                      {showSolution ? '✓ Solution shown' : 'Show solution'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Step Navigation */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-s-muted uppercase tracking-wide mb-3">
                All Steps
              </p>
              {tutorial.steps.map((step, index) => (
                <button
                  key={step.id}
                  onClick={() => setCurrentStepIndex(index)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    index === currentStepIndex
                      ? 'bg-s-accent-soft border-2 border-s-accent'
                      : 'bg-s-panel border border-s-line hover:border-s-accent/30'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {completedSteps.has(step.id) ? (
                      <CheckCircle className="w-5 h-5 text-s-ok flex-shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-s-faint flex-shrink-0" />
                    )}
                    <span className={`text-sm ${
                      index === currentStepIndex
                        ? 'font-semibold text-s-muted'
                        : 'text-s-muted'
                    }`}>
                      {index + 1}. {step.title}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Language Tabs & Controls */}
          <div className="border-b border-s-line bg-s-panel">
            <div className="flex items-center justify-between px-4 py-2">
              <div className="flex items-center space-x-1">
                {tutorial.languages.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleLanguageChange(lang)}
                    className={`px-4 py-2 text-sm font-medium rounded-t transition-colors ${
                      activeLanguage === lang
                        ? 'bg-s-raised text-s-accent border-b-2 border-s-accent'
                        : 'text-s-muted hover:text-s-text'
                    }`}
                  >
                    <span className="mr-2">{getLanguageIcon(lang)}</span>
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </button>
                ))}
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1 mr-2">
                  <button
                    onClick={() => setViewMode('code')}
                    className={`p-2 rounded ${viewMode === 'code' ? 'bg-s-raised' : 'hover:bg-s-raised'}`}
                    title="Code only"
                  >
                    <Code className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('split')}
                    className={`p-2 rounded ${viewMode === 'split' ? 'bg-s-raised' : 'hover:bg-s-raised'}`}
                    title="Split view"
                  >
                    <div className="w-4 h-4 grid grid-cols-2 gap-0.5">
                      <div className="bg-current" />
                      <div className="bg-current" />
                    </div>
                  </button>
                  <button
                    onClick={() => setViewMode('preview')}
                    className={`p-2 rounded ${viewMode === 'preview' ? 'bg-s-raised' : 'hover:bg-s-raised'}`}
                    title="Preview only"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
                
                <button
                  onClick={handleResetCode}
                  className="p-2 hover:bg-s-raised rounded"
                  title="Reset code"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={handleCopyCode}
                  className="p-2 hover:bg-s-raised rounded"
                  title="Copy code"
                >
                  {copied ? <Check className="w-4 h-4 text-s-ok" /> : <Copy className="w-4 h-4" />}
                </button>
                <button
                  onClick={handleRunCode}
                  disabled={isRunning}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Play className="w-4 h-4" />
                  <span>{isRunning ? 'Running...' : 'Run Code'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Editor & Preview Split */}
          <div className="flex-1 flex overflow-hidden">
            {/* Code Editor */}
            {(viewMode === 'code' || viewMode === 'split') && (
              <div className={viewMode === 'split' ? 'w-1/2 border-r border-s-line' : 'w-full'}>
                <Editor
                  height="100%"
                  language={activeLanguage === 'react' || activeLanguage === 'vue' ? 'typescript' : activeLanguage}
                  value={code}
                  onChange={(value) => handleCodeChange(value || '')}
                  onMount={handleEditorMount}
                  theme={studioTheme(mode)}
                  beforeMount={defineStudioThemes}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 2,
                    wordWrap: 'on',
                    glyphMargin: true
                  }}
                />
              </div>
            )}

            {/* Live Preview / Output */}
            {(viewMode === 'preview' || viewMode === 'split') && (
              <div className={viewMode === 'split' ? 'w-1/2' : 'w-full'}>
                <div className="h-full flex flex-col bg-s-raised">
                  <div className="border-b border-s-line px-4 py-2 bg-s-panel">
                    <h3 className="text-[14px] font-semibold text-s-muted">
                      Output & Preview
                    </h3>
                  </div>
                  <div className="flex-1 overflow-auto p-4">
                    {output ? (
                      <pre className="text-sm text-s-text font-mono whitespace-pre-wrap">
                        {output}
                      </pre>
                    ) : (
                      <div className="flex items-center justify-center h-full text-s-muted">
                        <div className="text-center">
                          <Play className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <p>Run the code to see output</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="border-t border-s-line bg-s-panel px-6 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevStep}
            disabled={currentStepIndex === 0}
            className="btn-secondary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>
          
          <div className="flex items-center space-x-2 text-sm text-s-muted">
            <CheckCircle className="w-4 h-4 text-s-ok" />
            <span>{completedSteps.size} of {tutorial.steps.length} completed</span>
          </div>
          
          <button
            onClick={handleNextStep}
            className="btn-primary flex items-center space-x-2"
          >
            <span>{isLastStep ? 'Complete Tutorial' : 'Next Step'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
