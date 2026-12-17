/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Your dedication inspires others 🌠
 */

import { defineStudioThemes, studioTheme } from '@/studio/monacoTheme';
import { useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Play,
  Copy,
  Download,
  RefreshCw,
  Maximize2,
  Code2,
  Eye,
  CheckCircle,
  AlertCircle,
  BookOpen,
  Lightbulb,
  Zap
} from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';
import { getErrorMessage } from '@/utils/errors';

interface CodeTab {
  id: string;
  label: string;
  language: string;
  code: string;
  description?: string;
}

interface Tutorial {
  title: string;
  description: string;
  steps: {
    title: string;
    content: string;
    highlight?: { start: number; end: number };
  }[];
}

interface Challenge {
  title: string;
  description: string;
  task: string;
  hint?: string;
  solution: string;
}

interface InteractiveCodePlaygroundProps {
  title: string;
  description: string;
  tabs: CodeTab[];
  tutorial?: Tutorial;
  challenges?: Challenge[];
  livePreview?: boolean;
  previewComponent?: React.ReactNode;
  onRun?: (code: string, language: string) => void;
}

export default function InteractiveCodePlayground({
  title,
  description,
  tabs,
  tutorial,
  challenges,
  livePreview = false,
  previewComponent,
  onRun
}: InteractiveCodePlaygroundProps) {
  const { mode } = useThemeStore();
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || '');
  const [code, setCode] = useState<Record<string, string>>(
    tabs.reduce((acc, tab) => ({ ...acc, [tab.id]: tab.code }), {})
  );
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [layout, setLayout] = useState<'split' | 'editor' | 'preview'>('split');
  const [showTutorial, setShowTutorial] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [showChallenges, setShowChallenges] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeTabData = tabs.find(t => t.id === activeTab);
  const currentCode = code[activeTab] || '';

  const handleRun = async () => {
    if (!onRun || !activeTabData) return;
    
    setIsRunning(true);
    setError(null);
    setOutput('Running...');

    try {
      await onRun(currentCode, activeTabData.language);
      setOutput('Execution completed successfully');
    } catch (err) {
      setError(getErrorMessage(err, 'Execution failed'));
      setOutput('');
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([currentCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTab}.${getFileExtension(activeTabData?.language || 'javascript')}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    const originalCode = tabs.find(t => t.id === activeTab)?.code || '';
    setCode(prev => ({ ...prev, [activeTab]: originalCode }));
    setOutput('');
    setError(null);
  };

  const getFileExtension = (language: string): string => {
    const extensions: Record<string, string> = {
      javascript: 'js',
      typescript: 'ts',
      solidity: 'sol',
      html: 'html',
      css: 'css',
      json: 'json',
      python: 'py'
    };
    return extensions[language] || 'txt';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h2 className="text-[20px] tracking-tight font-semibold mb-2">{title}</h2>
          <p className="text-s-muted">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          {tutorial && (
            <button
              onClick={() => setShowTutorial(!showTutorial)}
              className={`px-3 py-2 rounded-lg flex items-center gap-2 text-sm font-medium ${
                showTutorial
                  ? 'bg-s-accent-soft text-s-accent'
                  : 'bg-s-raised hover:bg-s-line'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Tutorial
            </button>
          )}
          {challenges && challenges.length > 0 && (
            <button
              onClick={() => setShowChallenges(!showChallenges)}
              className={`px-3 py-2 rounded-lg flex items-center gap-2 text-sm font-medium ${
                showChallenges
                  ? 'bg-s-warn/10 text-s-warn'
                  : 'bg-s-raised hover:bg-s-line'
              }`}
            >
              <Zap className="w-4 h-4" />
              Challenges
            </button>
          )}
        </div>
      </div>

      {/* Tutorial Panel */}
      {showTutorial && tutorial && (
        <div className="bg-s-accent-soft border border-s-accent/30 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-s-accent" />
            {tutorial.title}
          </h3>
          <p className="text-sm text-s-muted mb-4">{tutorial.description}</p>
          
          <div className="space-y-4">
            {tutorial.steps.map((step, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  currentStep === index
                    ? 'border-s-accent bg-s-panel'
                    : 'border-transparent bg-s-accent-soft'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                    currentStep > index
                      ? 'bg-s-ok/10 text-s-ok'
                      : currentStep === index
                      ? 'bg-s-accent text-s-accent-ink'
                      : 'bg-s-line-strong text-s-muted'
                  }`}>
                    {currentStep > index ? '✓' : index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">{step.title}</h4>
                    <p className="text-sm text-s-muted">{step.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              className="bg-s-accent text-s-accent-ink px-4 py-2 hover:bg-s-accent/90 disabled:bg-s-raised disabled:text-s-faint rounded-lg text-sm font-medium"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentStep(Math.min(tutorial.steps.length - 1, currentStep + 1))}
              disabled={currentStep === tutorial.steps.length - 1}
              className="bg-s-accent text-s-accent-ink px-4 py-2 hover:bg-s-accent/90 disabled:bg-s-raised disabled:text-s-faint rounded-lg text-sm font-medium"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Challenges Panel */}
      {showChallenges && challenges && (
        <div className="bg-s-warn/10 border border-s-warn/30 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-s-warn" />
            Coding Challenges
          </h3>
          <div className="space-y-4">
            {challenges.map((challenge, index) => (
              <details key={index} className="group">
                <summary className="cursor-pointer p-4 bg-s-panel rounded-lg border border-s-warn/30 hover:border-s-warn">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{challenge.title}</span>
                    <Lightbulb className="w-4 h-4 text-s-warn group-open:rotate-180 transition-transform" />
                  </div>
                  <p className="text-sm text-s-muted mt-1">{challenge.description}</p>
                </summary>
                <div className="mt-2 p-4 bg-s-panel rounded-lg border border-s-warn/30">
                  <div className="mb-4">
                    <h4 className="font-medium text-sm mb-2">Task:</h4>
                    <p className="text-sm text-s-muted">{challenge.task}</p>
                  </div>
                  {challenge.hint && (
                    <details className="mb-4">
                      <summary className="cursor-pointer text-sm font-medium text-s-warn">
                        Show Hint
                      </summary>
                      <p className="mt-2 text-sm text-s-muted">{challenge.hint}</p>
                    </details>
                  )}
                  <details>
                    <summary className="cursor-pointer text-sm font-medium text-s-ok">
                      Show Solution
                    </summary>
                    <pre className="mt-2 p-3 bg-s-raised rounded text-xs overflow-x-auto">
                      <code>{challenge.solution}</code>
                    </pre>
                  </details>
                </div>
              </details>
            ))}
          </div>
        </div>
      )}

      {/* Main Playground */}
      <div className="border border-s-line rounded-lg overflow-hidden bg-s-panel">
        {/* Toolbar */}
        <div className="border-b border-s-line bg-s-raised px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Language Tabs */}
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-s-accent-soft text-s-accent'
                    : 'text-s-muted hover:bg-s-raised'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {onRun && (
              <button
                onClick={handleRun}
                disabled={isRunning}
                className="bg-s-accent text-s-accent-ink px-3 py-1.5 hover:bg-s-accent/90 disabled:bg-s-raised disabled:text-s-faint rounded text-sm font-medium flex items-center gap-2"
              >
                {isRunning ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Run
                  </>
                )}
              </button>
            )}
            <button
              onClick={handleCopy}
              className="p-1.5 hover:bg-s-raised rounded"
              title="Copy code"
            >
              {copied ? <CheckCircle className="w-4 h-4 text-s-ok" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={handleDownload}
              className="p-1.5 hover:bg-s-raised rounded"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={handleReset}
              className="p-1.5 hover:bg-s-raised rounded"
              title="Reset to original"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <div className="h-4 w-px bg-s-line-strong" />
            <button
              onClick={() => setLayout(layout === 'split' ? 'editor' : layout === 'editor' ? 'preview' : 'split')}
              className="p-1.5 hover:bg-s-raised rounded"
              title="Toggle layout"
            >
              {layout === 'split' ? <Code2 className="w-4 h-4" /> : layout === 'editor' ? <Eye className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Tab Description */}
        {activeTabData?.description && (
          <div className="px-4 py-2 bg-s-accent-soft border-b border-s-accent/30 text-sm text-s-accent">
            {activeTabData.description}
          </div>
        )}

        {/* Editor & Preview Area */}
        <div className={`flex ${layout === 'split' ? 'flex-row' : 'flex-col'}`}>
          {/* Editor */}
          {layout !== 'preview' && (
            <div className={`${layout === 'split' ? 'w-1/2 border-r border-s-line' : 'w-full'}`}>
              <Editor
                height="600px"
                language={activeTabData?.language || 'javascript'}
                value={currentCode}
                onChange={(value) => setCode(prev => ({ ...prev, [activeTab]: value || '' }))}
                theme={studioTheme(mode)}
                beforeMount={defineStudioThemes}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: 'on'
                }}
              />
            </div>
          )}

          {/* Preview/Output */}
          {layout !== 'editor' && (livePreview || output || error) && (
            <div className={`${layout === 'split' ? 'w-1/2' : 'w-full'} bg-s-raised`}>
              {livePreview && previewComponent ? (
                <div className="h-[500px] overflow-auto p-4">
                  {previewComponent}
                </div>
              ) : (
                <div className="h-[500px] overflow-auto p-4 font-mono text-sm">
                  {error ? (
                    <div className="flex items-start gap-2 text-s-err">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <pre className="whitespace-pre-wrap">{error}</pre>
                    </div>
                  ) : output ? (
                    <div className="flex items-start gap-2 text-s-ok">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <pre className="whitespace-pre-wrap">{output}</pre>
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-s-muted">
                      <div className="text-center">
                        <Eye className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>Output will appear here</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Learning Notes */}
      <div className="bg-s-accent-soft border border-s-accent/30 rounded-lg p-4">
        <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-s-accent" />
          Key Concepts
        </h3>
        <ul className="text-sm text-s-muted space-y-1 ml-6 list-disc">
          <li>This code is a learning example. Test and audit it before using it in a real project</li>
          <li>Try modifying the code to see how it changes the behavior</li>
          <li>Check the challenges above to test your understanding</li>
        </ul>
      </div>
    </div>
  );
}
