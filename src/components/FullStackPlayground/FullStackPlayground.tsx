/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Your potential is limitless 🌌
 */

import { defineStudioThemes, studioTheme } from '@/studio/monacoTheme';
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { LiveProvider, LivePreview, LiveError } from 'react-live';
import * as LucideIcons from 'lucide-react';
import {
  Code2,
  Eye,
  FileCode,
  FileText,
  Palette,
  RefreshCw,
  Copy,
  Download,
  CheckCircle,
  Maximize2,
  Minimize2,
  Sparkles,
  AlertTriangle,
  Layers
} from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';

export interface PlaygroundFile {
  id: string;
  name: string;
  language: 'typescript' | 'javascript' | 'solidity' | 'css' | 'html' | 'json';
  code: string;
  icon?: 'react' | 'contract' | 'style' | 'config';
}

interface FullStackPlaygroundProps {
  title: string;
  description: string;
  files: PlaygroundFile[];
  scope?: Record<string, unknown>;
  previewStyles?: string;
}

const getFileIcon = (icon?: string, language?: string) => {
  if (icon === 'react' || language === 'typescript' || language === 'javascript') {
    return <FileCode className="w-4 h-4 text-s-accent" />;
  }
  if (icon === 'contract' || language === 'solidity') {
    return <FileText className="w-4 h-4 text-s-accent" />;
  }
  if (icon === 'style' || language === 'css') {
    return <Palette className="w-4 h-4 text-s-accent" />;
  }
  return <FileCode className="w-4 h-4 text-s-muted" />;
};

const getLanguageForMonaco = (language: string): string => {
  const map: Record<string, string> = {
    typescript: 'typescript',
    javascript: 'javascript',
    solidity: 'sol',
    css: 'css',
    html: 'html',
    json: 'json'
  };
  return map[language] || 'plaintext';
};

export default function FullStackPlayground({
  title,
  description,
  files: initialFiles,
  scope = {},
  previewStyles = ''
}: FullStackPlaygroundProps) {
  const { mode } = useThemeStore();
  const [files, setFiles] = useState<PlaygroundFile[]>(initialFiles);
  const [activeFileId, setActiveFileId] = useState(initialFiles[0]?.id || '');
  const [layout, setLayout] = useState<'split' | 'editor' | 'preview'>('split');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  const activeFile = files.find(f => f.id === activeFileId);
  
  // Find the main React component file for live preview
  const reactFile = files.find(f => 
    f.language === 'typescript' || f.language === 'javascript'
  );

  // react-live compiles TypeScript itself (enableTypeScript on the provider),
  // so only the module syntax it cannot run is removed: imports come from the
  // provided scope, and export keywords are dropped but the declarations stay.
  const reactCode = reactFile?.code;
  const transformedCode = useMemo(() => {
    if (reactCode === undefined) return '';

    const code = reactCode
      .replace(/^import\s+.*?from\s+['"].*?['"];?\s*$/gm, '')
      .replace(/^export\s+default\s+/gm, '')
      .replace(/^export\s+/gm, '')
      .replace(/\n\s*\n\s*\n/g, '\n\n');

    return code.trim();
  }, [reactCode]);

  const handleCodeChange = (newCode: string | undefined) => {
    if (!activeFileId || !newCode) return;
    setFiles(prev => prev.map(f => 
      f.id === activeFileId ? { ...f, code: newCode } : f
    ));
  };

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownload = () => {
    if (!activeFile) return;
    const extensions: Record<string, string> = {
      typescript: 'tsx',
      javascript: 'jsx',
      solidity: 'sol',
      css: 'css',
      html: 'html',
      json: 'json'
    };
    const blob = new Blob([activeFile.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeFile.name}.${extensions[activeFile.language] || 'txt'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setFiles(initialFiles);
    setPreviewKey(k => k + 1);
  };

  const handleRefreshPreview = () => {
    setPreviewKey(k => k + 1);
  };

  // Enhanced scope with common React and Web3 utilities
  const enhancedScope = {
    // React
    React,
    useState,
    useEffect,
    useMemo,
    useCallback,
    // Lucide icons (commonly used)
    Wallet: LucideIcons.Wallet,
    Check: LucideIcons.Check,
    X: LucideIcons.X,
    Loader: LucideIcons.Loader2,
    AlertCircle: LucideIcons.AlertCircle,
    CheckCircle: LucideIcons.CheckCircle,
    ExternalLink: LucideIcons.ExternalLink,
    Copy: LucideIcons.Copy,
    RefreshCw: LucideIcons.RefreshCw,
    // Custom scope from props
    ...scope
  };

  const containerClass = isFullscreen 
    ? 'fixed inset-0 z-50 bg-s-panel p-4 overflow-auto'
    : '';

  return (
    <div className={`space-y-6 ${containerClass}`}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <Layers className="w-6 h-6 text-s-accent" />
            <h2 className="text-[20px] tracking-tight font-semibold">{title}</h2>
          </div>
          <p className="text-s-muted">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 hover:bg-s-raised rounded-lg"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Main Playground */}
      <div className="border border-s-line rounded-xl overflow-hidden bg-s-panel">
        {/* Top Toolbar - File Tabs */}
        <div className="border-b border-s-line bg-s-raised">
          <div className="flex items-center justify-between px-2 py-1">
            {/* File Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto">
              {files.map(file => (
                <button
                  key={file.id}
                  onClick={() => setActiveFileId(file.id)}
                  className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap ${
                    activeFileId === file.id
                      ? 'bg-s-panel text-s-accent border-t-2 border-x border-s-accent'
                      : 'text-s-muted hover:bg-s-raised'
                  }`}
                >
                  {getFileIcon(file.icon, file.language)}
                  <span>{file.name}</span>
                  <span className="text-xs text-s-muted">.{file.language === 'typescript' ? 'tsx' : file.language}</span>
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 ml-4">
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
                title="Download file"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={handleReset}
                className="p-1.5 hover:bg-s-raised rounded"
                title="Reset all files"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <div className="h-4 w-px bg-s-line-strong mx-1" />
              <button
                onClick={() => setLayout('editor')}
                className={`p-1.5 rounded ${layout === 'editor' ? 'bg-s-accent-soft text-s-accent' : 'hover:bg-s-raised'}`}
                title="Editor only"
              >
                <Code2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLayout('split')}
                className={`p-1.5 rounded ${layout === 'split' ? 'bg-s-accent-soft text-s-accent' : 'hover:bg-s-raised'}`}
                title="Split view"
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLayout('preview')}
                className={`p-1.5 rounded ${layout === 'preview' ? 'bg-s-accent-soft text-s-accent' : 'hover:bg-s-raised'}`}
                title="Preview only"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Editor & Preview */}
        <div className={`flex ${layout === 'split' ? 'flex-row' : 'flex-col'}`} style={{ height: isFullscreen ? 'calc(100vh - 200px)' : '600px' }}>
          {/* Editor Panel */}
          {layout !== 'preview' && (
            <div className={`${layout === 'split' ? 'w-1/2 border-r border-s-line' : 'w-full h-full'} flex flex-col`}>
              {/* File description */}
              {activeFile && (
                <div className="px-4 py-2 bg-s-raised border-b border-s-line text-xs text-s-muted">
                  {activeFile.language === 'solidity' && '📝 Smart Contract - Compile and deploy to testnet'}
                  {activeFile.language === 'typescript' && '⚛️ React Component - Edit to see live changes'}
                  {activeFile.language === 'css' && '🎨 Styles - Customize the appearance'}
                </div>
              )}
              <div className="flex-1">
                <Editor
                  height="100%"
                  language={getLanguageForMonaco(activeFile?.language || 'typescript')}
                  value={activeFile?.code || ''}
                  onChange={handleCodeChange}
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
                    padding: { top: 16 }
                  }}
                />
              </div>
            </div>
          )}

          {/* Preview Panel */}
          {layout !== 'editor' && (
            <div className={`${layout === 'split' ? 'w-1/2' : 'w-full h-full'} flex flex-col bg-s-raised`}>
              {/* Preview Header */}
              <div className="bg-s-accent text-s-accent-ink flex items-center justify-between px-4 py-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span className="font-medium text-sm">Live Preview</span>
                </div>
                <button
                  onClick={handleRefreshPreview}
                  className="p-1 hover:bg-s-line rounded"
                  title="Refresh preview"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {/* Injected Styles */}
              <style>{previewStyles}</style>
              
              {/* Live Preview Container */}
              <div className="flex-1 overflow-auto p-4">
                {reactFile ? (
                  <LiveProvider 
                    key={previewKey}
                    code={transformedCode} 
                    scope={enhancedScope}
                    noInline={true}
                    enableTypeScript
                  >
                    <div className="bg-s-panel rounded-lg p-4 min-h-[200px]">
                      <LivePreview />
                    </div>
                    <LiveError className="mt-4 p-4 bg-s-err/10 border border-s-err/30 rounded-lg text-s-err text-sm font-mono" />
                  </LiveProvider>
                ) : (
                  <div className="flex items-center justify-center h-full text-s-muted">
                    <div className="text-center">
                      <AlertTriangle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No React component to preview</p>
                      <p className="text-sm">Add a .tsx or .jsx file to see live preview</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Help Section */}
      <div className="bg-s-panel border border-s-accent/30 rounded-lg p-4">
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-s-accent" />
          Full-Stack Playground
        </h3>
        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-start gap-2">
            <FileCode className="w-4 h-4 text-s-accent mt-0.5" />
            <div>
              <span className="font-medium">React Components</span>
              <p className="text-s-muted">Edit TSX/JSX with live preview</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <FileText className="w-4 h-4 text-s-accent mt-0.5" />
            <div>
              <span className="font-medium">Smart Contracts</span>
              <p className="text-s-muted">Solidity with syntax highlighting</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Palette className="w-4 h-4 text-s-accent mt-0.5" />
            <div>
              <span className="font-medium">Styles</span>
              <p className="text-s-muted">CSS applied in real-time</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
