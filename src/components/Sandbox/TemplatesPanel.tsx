/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Templates Panel for Web Sandbox
 */

import { useState, useMemo } from 'react';
import {
  Sparkles,
  Search,
  Layers,
  Code2,
  Wallet,
  Layout,
  Globe,
  Gamepad2,
  Wrench,
  ChevronRight,
  Loader2,
  X
} from 'lucide-react';
import { webTemplates, searchWebTemplates, type WebTemplate } from '@/utils/webTemplates';
import { cn } from '@/utils/helpers';

interface TemplatesPanelProps {
  onSelectTemplate: (files: { id: string; name: string; language: string; content: string; isEntry?: boolean }[]) => void;
  onClose?: () => void;
}

const CATEGORIES = [
  { id: 'all', name: 'All', icon: Layers },
  { id: 'starter', name: 'Starter', icon: Code2 },
  { id: 'web3', name: 'Web3', icon: Wallet },
  { id: 'ui', name: 'UI', icon: Layout },
  { id: 'api', name: 'API', icon: Globe },
  { id: 'game', name: 'Games', icon: Gamepad2 },
  { id: 'utility', name: 'Utility', icon: Wrench },
] as const;

const DIFFICULTY_COLORS = {
  beginner: 'bg-s-ok/10 text-s-ok',
  intermediate: 'bg-s-warn/10 text-s-warn',
  advanced: 'bg-s-err/10 text-s-err',
};

export default function TemplatesPanel({ onSelectTemplate, onClose }: TemplatesPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'templates' | 'ai'>('templates');

  // Filter templates
  const filteredTemplates = useMemo(() => {
    let results = searchQuery ? searchWebTemplates(searchQuery) : webTemplates;
    if (selectedCategory !== 'all') {
      results = results.filter(t => t.category === selectedCategory);
    }
    return results;
  }, [searchQuery, selectedCategory]);

  // AI generation (matches closest template)
  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) return;
    
    setIsGenerating(true);
    
    try {
      await new Promise(r => setTimeout(r, 1500)); // Simulate AI
      
      const matches = searchWebTemplates(aiPrompt);
      const template = matches[0] || webTemplates[0];
      
      const filesWithIds = template.files.map((f, i) => ({
        ...f,
        id: `${template.id}-${i}-${Date.now()}`
      }));
      
      onSelectTemplate(filesWithIds);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectTemplate = (template: WebTemplate) => {
    const filesWithIds = template.files.map((f, i) => ({
      ...f,
      id: `${template.id}-${i}-${Date.now()}`
    }));
    onSelectTemplate(filesWithIds);
  };

  return (
    <div className="flex flex-col h-full bg-s-panel text-s-text">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-s-line">
        <h2 className="font-semibold flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-s-accent" />
          Templates
        </h2>
        {onClose && (
          <button onClick={onClose} className="p-1 hover:bg-s-raised rounded">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-s-line">
        <button
          onClick={() => setActiveTab('templates')}
          className={cn(
            "flex-1 py-3 text-sm font-medium transition-colors",
            activeTab === 'templates'
              ? "text-s-accent border-b-2 border-s-accent"
              : "text-s-muted hover:text-s-text"
          )}
        >
          Templates
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={cn(
            "flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2",
            activeTab === 'ai'
              ? "text-s-accent border-b-2 border-s-accent"
              : "text-s-muted hover:text-s-text"
          )}
        >
          <Sparkles className="w-4 h-4" />
          AI Builder
        </button>
      </div>

      {activeTab === 'ai' ? (
        /* AI Builder Tab */
        <div className="p-4 flex flex-col gap-4">
          <p className="text-sm text-s-muted">
            Describe what you want to build and AI will generate it.
          </p>
          
          <textarea
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="e.g., A crypto wallet dashboard with balance display..."
            className="w-full h-32 p-3 bg-s-sunken border border-s-line rounded-lg text-sm resize-none focus:outline-none focus:border-s-accent"
          />
          
          <button
            onClick={handleAIGenerate}
            disabled={isGenerating || !aiPrompt.trim()}
            className="bg-s-panel border-s-line border w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate
              </>
            )}
          </button>

          <div className="mt-4">
            <p className="text-xs text-s-muted mb-2">Try these:</p>
            <div className="flex flex-wrap gap-2">
              {['Wallet connect UI', 'NFT gallery', 'Todo app', 'Dashboard'].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => setAiPrompt(prompt)}
                  className="px-3 py-1.5 text-xs bg-s-raised hover:bg-s-line rounded-full transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Templates Tab */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Search */}
          <div className="p-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-s-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates..."
                className="w-full pl-10 pr-4 py-2 bg-s-sunken border border-s-line rounded-lg text-sm focus:outline-none focus:border-s-accent"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="px-3 pb-3 flex gap-2 overflow-x-auto scrollbar-hide">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                    selectedCategory === cat.id
                      ? "bg-s-accent text-s-accent-ink"
                      : "bg-s-raised text-s-muted hover:bg-s-line"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Template List */}
          <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2">
            {filteredTemplates.length === 0 ? (
              <div className="text-center py-8 text-s-muted">
                No templates found
              </div>
            ) : (
              filteredTemplates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => handleSelectTemplate(template)}
                  className="w-full p-4 bg-s-sunken hover:bg-s-raised rounded-lg text-left transition-colors group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-[14px] truncate group-hover:text-s-accent transition-colors">
                        {template.name}
                      </h3>
                      <p className="text-xs text-s-muted mt-1 line-clamp-2">
                        {template.description}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-s-muted group-hover:text-s-accent flex-shrink-0 ml-2" />
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-xs font-medium",
                      DIFFICULTY_COLORS[template.difficulty]
                    )}>
                      {template.difficulty}
                    </span>
                    <span className="text-xs text-s-muted">
                      {template.files.length} files
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
