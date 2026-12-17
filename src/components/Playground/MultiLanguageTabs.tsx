/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Speak every language, build every dream
 */

import { defineStudioThemes, studioTheme } from '@/studio/monacoTheme';
import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Copy, CheckCircle } from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';
import { copyToClipboard } from '@/utils/helpers';

export interface LanguageTab {
  id: string;
  label: string;
  language: string;
  code: string;
  icon?: React.ReactNode;
}

interface MultiLanguageTabsProps {
  tabs: LanguageTab[];
  defaultTab?: string;
  onCodeChange?: (tabId: string, code: string) => void;
  readOnly?: boolean;
  height?: string;
}

export default function MultiLanguageTabs({
  tabs,
  defaultTab,
  onCodeChange,
  readOnly = false,
  height = '500px'
}: MultiLanguageTabsProps) {
  const { mode } = useThemeStore();
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);
  const [copied, setCopied] = useState<string | null>(null);

  const activeTabData = tabs.find(t => t.id === activeTab);

  const handleCopy = async (tabId: string, code: string) => {
    await copyToClipboard(code);
    setCopied(tabId);
    setTimeout(() => setCopied(null), 2000);
  };

  const getLanguageIcon = (language: string) => {
    switch (language) {
      case 'solidity':
        return '◆';
      case 'typescript':
      case 'javascript':
        return '⚡';
      case 'html':
        return '🌐';
      case 'css':
        return '🎨';
      case 'json':
        return '{}';
      default:
        return '📄';
    }
  };

  return (
    <div className="flex flex-col h-full bg-s-panel rounded-lg border border-s-line overflow-hidden">
      {/* Tab Headers */}
      <div className="flex items-center justify-between bg-s-raised border-b border-s-line px-2">
        <div className="flex items-center overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap
                transition-colors relative
                ${activeTab === tab.id
                  ? 'text-s-accent'
                  : 'text-s-muted hover:text-s-text'
                }
              `}
            >
              {tab.icon || <span className="text-lg">{getLanguageIcon(tab.language)}</span>}
              <span>{tab.label}</span>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-s-accent" />
              )}
            </button>
          ))}
        </div>

        {/* Copy Button */}
        {activeTabData && (
          <button
            onClick={() => handleCopy(activeTabData.id, activeTabData.code)}
            className="flex items-center gap-2 px-3 py-2 text-sm text-s-muted hover:text-s-text transition-colors"
            title="Copy code"
          >
            {copied === activeTabData.id ? (
              <>
                <CheckCircle className="w-4 h-4 text-s-ok" />
                <span className="text-s-ok">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden">
        {activeTabData && (
          <Editor
            height={height}
            language={activeTabData.language}
            value={activeTabData.code}
            onChange={(value) => {
              if (value && onCodeChange && !readOnly) {
                onCodeChange(activeTabData.id, value);
              }
            }}
            theme={studioTheme(mode)}
            beforeMount={defineStudioThemes}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: 'on',
              readOnly,
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              automaticLayout: true,
              padding: { top: 16, bottom: 16 },
              renderWhitespace: 'selection',
              bracketPairColorization: { enabled: true },
              guides: {
                bracketPairs: true,
                indentation: true,
              },
            }}
          />
        )}
      </div>
    </div>
  );
}
