/**
 * Monaco with the studio themes, compile diagnostics as markers, and
 * keyboard shortcuts for building. Reveals a line when asked (from a build
 * error or a guide step).
 */

import { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type { CompileError } from '../../services/solidityCompiler';
import { positionOfByteOffset } from '../../utils/abiArgs';
import { useThemeStore } from '../../stores/themeStore';
import { defineStudioThemes, studioTheme } from '../monacoTheme';
import { useStudio } from '../store';

type MonacoEditor = Parameters<OnMount>[0];
type Monaco = Parameters<OnMount>[1];

export interface RevealRequest {
  /** A solc byte offset into the file, converted once the text is loaded. */
  offset?: number;
  line?: number;
  column?: number;
  /** Changes every request so the same line can be revealed twice. */
  nonce: number;
}

export function CodeEditor({
  modelPath,
  path,
  value,
  onChange,
  readOnly,
  diagnostics,
  reveal,
  onBuild,
}: {
  /** Unique per project, so two projects with the same file name keep separate models. */
  modelPath: string;
  path: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  diagnostics: CompileError[];
  reveal?: RevealRequest | null;
  onBuild: () => void;
}) {
  const mode = useThemeStore((s) => s.mode);
  const settings = useStudio((s) => s.settings);
  const editorRef = useRef<MonacoEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const buildRef = useRef(onBuild);
  buildRef.current = onBuild;

  const revealRef = useRef(reveal);
  revealRef.current = reveal;
  const valueRef = useRef(value);
  valueRef.current = value;

  const applyReveal = (editor: MonacoEditor, request: RevealRequest) => {
    const at = request.offset !== undefined ? positionOfByteOffset(valueRef.current, request.offset) : { line: request.line ?? 1, column: request.column ?? 1 };
    editor.revealLineInCenter(at.line);
    editor.setPosition({ lineNumber: at.line, column: at.column });
    editor.focus();
  };

  const onMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    if (revealRef.current) applyReveal(editor, revealRef.current);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => buildRef.current());
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyB, () => buildRef.current());
  };

  useEffect(() => {
    const monaco = monacoRef.current;
    const model = editorRef.current?.getModel();
    if (!monaco || !model) return;
    const markers = diagnostics.flatMap((d) => {
        const loc = d.sourceLocation;
        if (!loc || loc.file !== path || loc.start < 0) return [];
        const start = positionOfByteOffset(value, loc.start);
        const end = positionOfByteOffset(value, Math.max(loc.end, loc.start + 1));
        return [{
          severity: d.type === 'error' ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
          message: d.message,
          startLineNumber: start.line,
          startColumn: start.column,
          endLineNumber: end.line,
          endColumn: end.column,
        }];
      });
    monaco.editor.setModelMarkers(model, 'solc', markers);
  }, [diagnostics, path, value]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !reveal) return;
    applyReveal(editor, reveal);
    // Only a new reveal request moves the cursor.
  }, [reveal]);

  return (
    <Editor
      path={modelPath}
      value={value}
      language="sol"
      theme={studioTheme(mode)}
      beforeMount={defineStudioThemes}
      onMount={onMount}
      onChange={(v) => onChange(v ?? '')}
      loading={<div className="h-full w-full p-4"><div className="s-skeleton h-4 w-2/3" /><div className="s-skeleton mt-2 h-4 w-1/2" /><div className="s-skeleton mt-2 h-4 w-3/5" /></div>}
      options={{
        readOnly,
        fontSize: settings.editorFontSize,
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontLigatures: true,
        minimap: { enabled: settings.minimap },
        wordWrap: settings.wordWrap ? 'on' : 'off',
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        padding: { top: 12 },
        renderLineHighlight: 'line',
        automaticLayout: true,
        tabSize: 4,
      }}
    />
  );
}
