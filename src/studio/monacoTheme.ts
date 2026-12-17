/**
 * The Monaco themes every editor on the site uses. Hex values mirror the
 * tokens in studio.css, because Monaco cannot read CSS variables.
 */

import type { BeforeMount } from '@monaco-editor/react';

export const defineStudioThemes: BeforeMount = (monaco) => {
  monaco.editor.defineTheme('studio-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '6e6e76', fontStyle: 'italic' },
      { token: 'keyword', foreground: '9d8aff' },
      { token: 'string', foreground: '9ad19a' },
      { token: 'number', foreground: 'e8b240' },
      { token: 'type', foreground: '8fb8ff' },
    ],
    colors: {
      'editor.background': '#141417',
      'editor.lineHighlightBackground': '#1c1c20',
      'editorLineNumber.foreground': '#4a4a52',
      'editorLineNumber.activeForeground': '#a0a0a8',
      'editorGutter.background': '#141417',
      'editor.selectionBackground': '#9d8aff33',
      'editorCursor.foreground': '#9d8aff',
      'editorIndentGuide.background1': '#26262b',
      'scrollbarSlider.background': '#38383e88',
    },
  });
  monaco.editor.defineTheme('studio-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '8c8c93', fontStyle: 'italic' },
      { token: 'keyword', foreground: '6c47e6' },
      { token: 'string', foreground: '1c7a3e' },
      { token: 'number', foreground: '9a6200' },
      { token: 'type', foreground: '2c5fb8' },
    ],
    colors: {
      'editor.background': '#ffffff',
      'editor.lineHighlightBackground': '#f4f4f2',
      'editorLineNumber.foreground': '#b4b4b0',
      'editorLineNumber.activeForeground': '#5c5c63',
      'editor.selectionBackground': '#6c47e626',
      'editorCursor.foreground': '#6c47e6',
    },
  });
};

export function studioTheme(mode: 'dark' | 'light') {
  return mode === 'dark' ? 'studio-dark' : 'studio-light';
}
