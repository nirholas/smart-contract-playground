/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Make it work, make it right, make it beautiful ✨
 */

import { useState, useMemo } from 'react';
import { X, FileCode, Code2, Layers } from 'lucide-react';
import { sandboxTemplates, type SandboxTemplate } from '@/utils/sandboxTemplates';
import { contractTemplates, type ContractTemplate } from '@/utils/contractTemplates';

interface TemplateSelectorProps {
  onClose: () => void;
  onSelect: (template: SandboxTemplate) => void;
  onContractSelect?: (template: ContractTemplate) => void;
  showContractTemplates?: boolean;
}

export default function TemplateSelector({ 
  onClose, 
  onSelect, 
  onContractSelect,
  showContractTemplates = true 
}: TemplateSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [templateType, setTemplateType] = useState<'all' | 'workspace' | 'contract'>('all');

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'basic', label: 'Basic' },
    { id: 'token', label: 'Tokens' },
    { id: 'nft', label: 'NFTs' },
    { id: 'defi', label: 'DeFi' },
    { id: 'dao', label: 'DAO' },
    { id: 'security', label: 'Security' },
    { id: 'other', label: 'Utilities' },
  ];

  // Combine templates with type markers
  const allTemplates = useMemo(() => {
    const workspace = sandboxTemplates.map(t => ({ ...t, _type: 'workspace' as const }));
    const contracts = showContractTemplates 
      ? contractTemplates.map(t => ({ ...t, _type: 'contract' as const }))
      : [];
    return [...workspace, ...contracts];
  }, [showContractTemplates]);

  const filteredTemplates = useMemo(() => {
    return allTemplates.filter(template => {
      // Type filter
      if (templateType !== 'all' && template._type !== templateType) {
        return false;
      }
      
      // Category filter
      const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
      
      // Search filter
      const matchesSearch = !search || 
        template.name.toLowerCase().includes(search.toLowerCase()) ||
        template.description.toLowerCase().includes(search.toLowerCase());
      
      return matchesCategory && matchesSearch;
    });
  }, [allTemplates, templateType, selectedCategory, search]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-s-ok';
      case 'intermediate': return 'text-s-warn';
      case 'advanced': return 'text-s-err';
      default: return 'text-s-muted';
    }
  };

  const handleSelect = (template: typeof allTemplates[number]) => {
    if (template._type === 'contract' && onContractSelect) {
      // Extract the contract template without the _type marker
      const { _type, ...contractTemplate } = template as ContractTemplate & { _type: 'contract' };
      onContractSelect(contractTemplate as ContractTemplate);
    } else if (template._type === 'workspace') {
      const { _type, ...sandboxTemplate } = template as SandboxTemplate & { _type: 'workspace' };
      onSelect(sandboxTemplate as SandboxTemplate);
    }
  };

  // Stats
  const workspaceCount = sandboxTemplates.length;
  const contractCount = showContractTemplates ? contractTemplates.length : 0;
  const totalCount = workspaceCount + contractCount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-s-panel rounded-lg w-full max-w-5xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-s-line">
          <div>
            <h2 className="text-[17px] font-semibold text-s-text">
              Choose a Template
            </h2>
            <p className="text-sm text-s-muted">
              {totalCount} templates available ({workspaceCount} workspace, {contractCount} contracts)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-s-raised rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Type Toggle + Search */}
        <div className="p-4 border-b border-s-line space-y-3">
          {/* Type Toggle */}
          {showContractTemplates && (
            <div className="flex gap-2">
              <button
                onClick={() => setTemplateType('all')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 ${
                  templateType === 'all'
                    ? 'bg-s-accent-soft text-s-accent'
                    : 'bg-s-raised text-s-muted hover:bg-s-line'
                }`}
              >
                <Layers className="w-4 h-4" />
                All ({totalCount})
              </button>
              <button
                onClick={() => setTemplateType('workspace')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 ${
                  templateType === 'workspace'
                    ? 'bg-s-accent-soft text-s-accent'
                    : 'bg-s-raised text-s-muted hover:bg-s-line'
                }`}
              >
                <FileCode className="w-4 h-4" />
                Workspace ({workspaceCount})
              </button>
              <button
                onClick={() => setTemplateType('contract')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 ${
                  templateType === 'contract'
                    ? 'bg-s-ok/10 text-s-ok'
                    : 'bg-s-raised text-s-muted hover:bg-s-line'
                }`}
              >
                <Code2 className="w-4 h-4" />
                Contracts ({contractCount})
              </button>
            </div>
          )}
          
          {/* Search */}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="w-full px-4 py-2 border border-s-line rounded-lg bg-s-panel text-s-text"
          />
        </div>

        {/* Categories */}
        <div className="px-4 py-3 border-b border-s-line overflow-x-auto">
          <div className="flex gap-2">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? 'bg-s-accent-soft text-s-accent'
                    : 'bg-s-raised text-s-muted hover:bg-s-line'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Templates Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-s-muted">
              <FileCode className="w-16 h-16 mb-4 opacity-50" />
              <p>No templates found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map(template => (
                <button
                  key={`${template._type}-${template.id}`}
                  onClick={() => handleSelect(template)}
                  className="text-left p-4 border-2 border-s-line rounded-lg hover:border-s-accent transition-all group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {template._type === 'contract' ? (
                          <Code2 className="w-4 h-4 text-s-accent" />
                        ) : (
                          <FileCode className="w-4 h-4 text-s-accent" />
                        )}
                        <h3 className="font-semibold text-s-text group-hover:text-s-accent text-[14px]">
                          {template.name}
                        </h3>
                      </div>
                      <p className="text-xs text-s-muted mt-1 line-clamp-2">
                        {template.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs mt-3 flex-wrap">
                    <span className={`font-medium capitalize ${getDifficultyColor(template.difficulty)}`}>
                      {template.difficulty}
                    </span>
                    <span className="text-s-muted">•</span>
                    <span className="text-s-muted">
                      {template._type === 'contract' 
                        ? ('blockchain' in template ? template.blockchain : 'ethereum')
                        : `${(template as SandboxTemplate).files.length} files`
                      }
                    </span>
                    <span className="text-s-muted">•</span>
                    <span className="text-s-muted capitalize">
                      {template.category}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-s-line bg-s-raised">
          <p className="text-xs text-s-muted text-center">
            {filteredTemplates.length} templates shown • Select a template to start coding
          </p>
        </div>
      </div>
    </div>
  );
}
