/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Persistence beats perfection 🎖️
 */

import { useState } from 'react';
import { Copy, Check, Download, Share2, BookOpen, Code2 } from 'lucide-react';

export interface CodeSnippet {
  id: string;
  title: string;
  description: string;
  language: string;
  code: string;
  category: string;
  tags: string[];
  productionReady: boolean;
}

interface CodeSnippetManagerProps {
  snippets: CodeSnippet[];
  onInsert?: (code: string) => void;
}

export default function CodeSnippetManager({ 
  snippets, 
  onInsert 
}: CodeSnippetManagerProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', ...new Set(snippets.map(s => s.category))];

  const filteredSnippets = snippets.filter(snippet => {
    const matchesSearch = 
      snippet.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      snippet.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      snippet.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || snippet.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleCopy = async (snippet: CodeSnippet) => {
    await navigator.clipboard.writeText(snippet.code);
    setCopied(snippet.id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDownload = (snippet: CodeSnippet) => {
    const blob = new Blob([snippet.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${snippet.title.toLowerCase().replace(/\s+/g, '-')}.${getFileExtension(snippet.language)}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = async (snippet: CodeSnippet) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: snippet.title,
          text: snippet.description,
          url: window.location.href
        });
      } catch (err) {
        const cancelled = err instanceof DOMException && err.name === 'AbortError';
        if (!cancelled) {
          console.error('Share failed:', err);
        }
      }
    } else {
      // Fallback: copy link to clipboard
      await navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const getFileExtension = (language: string): string => {
    const extensions: Record<string, string> = {
      javascript: 'js',
      typescript: 'ts',
      solidity: 'sol',
      react: 'tsx',
      vue: 'vue',
      python: 'py',
      rust: 'rs',
      html: 'html',
      css: 'css'
    };
    return extensions[language] || 'txt';
  };

  const getLanguageColor = (language: string): string => {
    const colors: Record<string, string> = {
      javascript: 'bg-s-warn/10 text-s-warn',
      typescript: 'bg-s-accent-soft text-s-accent',
      solidity: 'bg-s-accent-soft text-s-accent',
      react: 'bg-s-accent-soft text-s-accent',
      vue: 'bg-s-ok/10 text-s-ok',
      python: 'bg-s-accent-soft text-s-accent',
      rust: 'bg-s-warn/10 text-s-warn'
    };
    return colors[language] || 'bg-s-raised text-s-text';
  };

  return (
    <div className="flex flex-col h-full bg-s-panel">
      {/* Header */}
      <div className="border-b border-s-line px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-s-accent" />
            <h2 className="text-[15px] font-semibold text-s-text">
              Code Snippets Library
            </h2>
          </div>
          <span className="text-sm text-s-muted">
            {filteredSnippets.length} snippets
          </span>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search snippets by name, description, or tags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border border-s-line rounded-lg focus:ring-2 focus:ring-s-accent/25 focus:border-transparent bg-s-panel text-s-text"
        />

        {/* Category Filter */}
        <div className="flex items-center space-x-2 mt-3 overflow-x-auto pb-2">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === category
                  ? 'bg-s-accent text-s-accent-ink'
                  : 'bg-s-raised text-s-muted hover:bg-s-line'
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Snippets List */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredSnippets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-s-muted">
            <Code2 className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg">No snippets found</p>
            <p className="text-sm mt-2">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSnippets.map((snippet) => (
              <div
                key={snippet.id}
                className="border border-s-line rounded-lg overflow-hidden hover:border-s-accent/30 transition-colors"
              >
                {/* Snippet Header */}
                <div className="bg-s-raised px-4 py-3 border-b border-s-line">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-s-text">
                          {snippet.title}
                        </h3>
                        {snippet.productionReady && (
                          <span className="px-2 py-0.5 text-xs font-medium bg-s-ok/10 text-s-ok rounded-full">
                            Production Ready
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-s-muted">
                        {snippet.description}
                      </p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded ${getLanguageColor(snippet.language)}`}>
                          {snippet.language}
                        </span>
                        {snippet.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 text-xs bg-s-raised text-s-muted rounded"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Code Preview */}
                <div className="bg-s-sunken p-4 overflow-x-auto">
                  <pre className="text-sm text-s-text font-mono">
                    <code>{snippet.code}</code>
                  </pre>
                </div>

                {/* Actions */}
                <div className="bg-s-raised px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleCopy(snippet)}
                      className="flex items-center space-x-2 px-3 py-1.5 text-sm font-medium text-s-muted hover:bg-s-raised rounded transition-colors"
                    >
                      {copied === snippet.id ? (
                        <>
                          <Check className="w-4 h-4 text-s-ok" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => handleDownload(snippet)}
                      className="flex items-center space-x-2 px-3 py-1.5 text-sm font-medium text-s-muted hover:bg-s-raised rounded transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </button>
                    
                    <button
                      onClick={() => handleShare(snippet)}
                      className="flex items-center space-x-2 px-3 py-1.5 text-sm font-medium text-s-muted hover:bg-s-raised rounded transition-colors"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Share</span>
                    </button>
                  </div>

                  {onInsert && (
                    <button
                      onClick={() => onInsert(snippet.code)}
                      className="btn-primary text-sm"
                    >
                      Insert into Editor
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
