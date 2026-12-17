/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 May your builds always succeed 🍀
 */

import { useState } from 'react';
import {
  FileCode,
  Folder,
  Plus,
  Trash2
} from 'lucide-react';
import { useWorkspaceStore } from '@/stores/workspaceStore';

interface FileTreeProps {
  onLog: (type: 'info' | 'success' | 'error' | 'warning', message: string) => void;
}

export default function FileTree({ onLog }: FileTreeProps) {
  const { 
    getCurrentWorkspace, 
    addFile, 
    deleteFile, 
    setActiveFile,
    getActiveFile 
  } = useWorkspaceStore();
  
  const [newFileName, setNewFileName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  
  const workspace = getCurrentWorkspace();
  const activeFile = getActiveFile();

  const handleCreateFile = () => {
    if (!workspace) return;
    
    if (!newFileName.trim()) {
      onLog('error', 'File name cannot be empty');
      return;
    }

    const fileId = addFile(workspace.id, {
      name: newFileName,
      path: newFileName,
      content: getDefaultContent(newFileName),
      language: getLanguageFromExtension(newFileName)
    });

    onLog('success', `Created ${newFileName}`);
    setNewFileName('');
    setIsCreating(false);
    setActiveFile(workspace.id, fileId);
  };

  const handleDeleteFile = (fileId: string, fileName: string) => {
    if (!workspace) return;
    
    if (confirm(`Delete ${fileName}?`)) {
      deleteFile(workspace.id, fileId);
      onLog('info', `Deleted ${fileName}`);
    }
  };

  const getLanguageFromExtension = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase();
    const languageMap: Record<string, string> = {
      'sol': 'solidity',
      'js': 'javascript',
      'ts': 'typescript',
      'json': 'json',
      'md': 'markdown',
      'txt': 'plaintext'
    };
    return languageMap[ext || ''] || 'plaintext';
  };

  const getDefaultContent = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase();
    
    if (ext === 'sol') {
      return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ${filename.replace('.sol', '')} {
    // Your code here
}`;
    }
    
    if (ext === 'js' || ext === 'ts') {
      return `// ${filename}\n\n`;
    }
    
    return '';
  };

  if (!workspace) {
    return (
      <div className="p-4 text-center text-s-muted">
        <p>No workspace loaded</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-3 border-b border-s-line">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-[14px] text-s-muted">
            Files
          </h3>
          <button
            onClick={() => setIsCreating(!isCreating)}
            className="p-1 hover:bg-s-raised rounded"
            title="New file"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {isCreating && (
          <div className="flex gap-1">
            <input
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFile();
                if (e.key === 'Escape') {
                  setIsCreating(false);
                  setNewFileName('');
                }
              }}
              placeholder="filename.sol"
              className="flex-1 px-2 py-1 text-sm border border-s-line rounded bg-s-panel"
              autoFocus
            />
            <button
              onClick={handleCreateFile}
              className="bg-s-accent text-s-accent-ink px-2 py-1 hover:bg-s-accent/90 rounded text-sm"
            >
              Add
            </button>
          </div>
        )}
      </div>

      {/* File List */}
      <div className="flex-1 overflow-y-auto">
        {workspace.files.length === 0 ? (
          <div className="p-4 text-center text-sm text-s-muted">
            <FileCode className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No files yet</p>
            <button
              onClick={() => setIsCreating(true)}
              className="mt-2 text-s-accent hover:underline"
            >
              Create your first file
            </button>
          </div>
        ) : (
          <div className="py-2">
            {workspace.files.map((file) => (
              <div
                key={file.id}
                onClick={() => setActiveFile(workspace.id, file.id)}
                className={`group flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-s-raised ${
                  file.id === activeFile?.id
                    ? 'bg-s-accent-soft text-s-accent'
                    : 'text-s-muted'
                }`}
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <FileCode className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm truncate">{file.name}</span>
                  {file.isModified && (
                    <span className="text-s-accent text-xs">●</span>
                  )}
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteFile(file.id, file.name);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-s-err/20 rounded"
                  title="Delete"
                >
                  <Trash2 className="w-3 h-3 text-s-err" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Workspace Info */}
      <div className="p-3 border-t border-s-line text-xs text-s-muted">
        <div className="flex items-center gap-2">
          <Folder className="w-3 h-3" />
          <span className="truncate">{workspace.name}</span>
        </div>
        <div className="mt-1">
          {workspace.files.length} file{workspace.files.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
}
