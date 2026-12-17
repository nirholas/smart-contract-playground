/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 The web is your canvas, code is your brush ��️
 */

import { useState } from 'react';
import {
  Sparkles,
  Loader,
  Code2,
  FileCode,
  TestTube,
  Lightbulb,
  Copy,
  CheckCircle
} from 'lucide-react';
import { generateContract, explainCode, generateTests } from '@/services/api';
import { usesHostedAi } from '@/services/aiBackend';
import { requestGeneratedContract } from '@/services/contractGenerator';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { copyToClipboard } from '@/utils/helpers';
import { getErrorMessage } from '@/utils/errors';

interface AIAssistantProps {
  onLog: (type: 'info' | 'success' | 'error' | 'warning', message: string) => void;
}

type AIMode = 'generate' | 'explain' | 'test';

export default function AIAssistant({ onLog }: AIAssistantProps) {
  const { getActiveFile, getCurrentWorkspace, addFile } = useWorkspaceStore();
  
  const [mode, setMode] = useState<AIMode>('generate');
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const hosted = usesHostedAi();
  const activeFile = getActiveFile();
  const workspace = getCurrentWorkspace();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      onLog('error', 'Please enter a prompt');
      return;
    }

    setIsLoading(true);
    onLog('info', 'AI is generating contract...');

    try {
      if (hosted) {
        const result = await requestGeneratedContract({ prompt });
        setResponse(result.code);
        onLog('success', 'Contract generated successfully!');
      } else {
        const result = await generateContract({ prompt });
        setResponse(result.code);
        onLog('success', 'Contract generated successfully!');

        if (result.explanation) {
          onLog('info', `AI: ${result.explanation}`);
        }
      }
    } catch (error) {
      onLog('error', `AI generation failed: ${getErrorMessage(error)}`);
      setResponse('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExplain = async () => {
    if (!activeFile) {
      onLog('error', 'No file selected to explain');
      return;
    }

    setIsLoading(true);
    onLog('info', 'AI is analyzing your code...');

    try {
      const result = await explainCode({ code: activeFile.content });
      setResponse(result.explanation);
      onLog('success', 'Code explanation generated!');
    } catch (error) {
      onLog('error', `AI explanation failed: ${getErrorMessage(error)}`);
      setResponse('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateTests = async () => {
    if (!activeFile) {
      onLog('error', 'No file selected to generate tests for');
      return;
    }

    setIsLoading(true);
    onLog('info', 'AI is generating tests...');

    try {
      const result = await generateTests({ code: activeFile.content });
      setResponse(result.tests);
      onLog('success', 'Test suite generated!');
    } catch (error) {
      onLog('error', `Test generation failed: ${getErrorMessage(error)}`);
      setResponse('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInsertCode = () => {
    if (!response || !workspace) return;

    if (mode === 'generate' || mode === 'test') {
      // Create new file
      const fileName = mode === 'test' 
        ? `${activeFile?.name.replace('.sol', '')}.test.sol` 
        : 'Generated.sol';
      
      addFile(workspace.id, {
        name: fileName,
        path: fileName,
        content: response,
        language: 'solidity'
      });
      
      onLog('success', `Created ${fileName}`);
    } else if (mode === 'explain') {
      // Just copy to clipboard
      handleCopy();
    }
  };

  const handleCopy = async () => {
    const success = await copyToClipboard(response);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onLog('success', 'Copied to clipboard!');
    }
  };

  const allModes = [
    { id: 'generate' as AIMode, label: 'Generate', icon: Code2, description: 'Create a new contract' },
    { id: 'explain' as AIMode, label: 'Explain', icon: Lightbulb, description: 'Explain code' },
    { id: 'test' as AIMode, label: 'Test', icon: TestTube, description: 'Generate tests' },
  ];
  const modes = hosted ? allModes.filter((m) => m.id === 'generate') : allModes;

  return (
    <div className="h-full flex flex-col p-4">
      {/* Mode Selector */}
      <div className="flex gap-2 mb-4">
        {modes.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              onClick={() => {
                setMode(m.id);
                setPrompt('');
                setResponse('');
              }}
              className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-colors ${
                mode === m.id
                  ? 'border-s-accent bg-s-accent-soft'
                  : 'border-s-line hover:border-s-line-strong'
              }`}
            >
              <Icon className={`w-5 h-5 ${mode === m.id ? 'text-s-accent' : 'text-s-muted'}`} />
              <span className={`text-sm font-medium ${mode === m.id ? 'text-s-muted' : 'text-s-muted'}`}>
                {m.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Input Area */}
      <div className="mb-4">
        {mode === 'generate' && (
          <>
            <label className="block text-sm font-medium text-s-muted mb-2">
              Describe the contract you want to create:
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Create an ERC721 NFT contract with minting and royalties..."
              className="w-full h-24 px-3 py-2 border border-s-line rounded-lg bg-s-panel resize-none"
              disabled={isLoading}
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="bg-s-accent text-s-accent-ink mt-2 w-full px-4 py-2 hover:bg-s-accent/90 disabled:bg-s-raised disabled:text-s-faint rounded-lg font-medium flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Contract
                </>
              )}
            </button>
          </>
        )}

        {mode === 'explain' && (
          <>
            <p className="text-sm text-s-muted mb-2">
              Selected file: <span className="font-medium">{activeFile?.name || 'None'}</span>
            </p>
            <button
              onClick={handleExplain}
              disabled={isLoading || !activeFile}
              className="bg-s-accent text-s-accent-ink w-full px-4 py-2 hover:bg-s-accent/90 disabled:bg-s-raised disabled:text-s-faint rounded-lg font-medium flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Lightbulb className="w-4 h-4" />
                  Explain Code
                </>
              )}
            </button>
          </>
        )}

        {mode === 'test' && (
          <>
            <p className="text-sm text-s-muted mb-2">
              Generate tests for: <span className="font-medium">{activeFile?.name || 'None'}</span>
            </p>
            <button
              onClick={handleGenerateTests}
              disabled={isLoading || !activeFile}
              className="bg-s-accent text-s-accent-ink w-full px-4 py-2 hover:bg-s-accent/90 disabled:bg-s-raised disabled:text-s-faint rounded-lg font-medium flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Generating Tests...
                </>
              ) : (
                <>
                  <TestTube className="w-4 h-4" />
                  Generate Tests
                </>
              )}
            </button>
          </>
        )}
      </div>

      {/* Response Area */}
      {response && (
        <div className="flex-1 flex flex-col border border-s-line rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 bg-s-raised border-b border-s-line">
            <span className="text-sm font-medium text-s-muted">
              AI Response
            </span>
            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="p-1 hover:bg-s-raised rounded"
                title="Copy"
              >
                {copied ? (
                  <CheckCircle className="w-4 h-4 text-s-ok" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
              {(mode === 'generate' || mode === 'test') && (
                <button
                  onClick={handleInsertCode}
                  className="bg-s-accent text-s-accent-ink px-2 py-1 hover:bg-s-accent/90 text-xs rounded flex items-center gap-1"
                >
                  <FileCode className="w-3 h-3" />
                  Insert as File
                </button>
              )}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 bg-s-panel">
            <pre className="text-sm font-mono whitespace-pre-wrap text-s-text">
              {response}
            </pre>
          </div>
        </div>
      )}

      {!response && !isLoading && (
        <div className="flex-1 flex items-center justify-center text-s-muted">
          <div className="text-center">
            <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">AI assistant ready to help</p>
            <p className="text-xs mt-1">
              {modes.find(m => m.id === mode)?.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
