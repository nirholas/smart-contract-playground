/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Your code has the power to change the world 🌍
 */

import { useState } from 'react';
import { MessageSquare, X, ChevronDown, ChevronUp, Info } from 'lucide-react';

export interface CodeAnnotation {
  lineStart: number;
  lineEnd?: number;
  type: 'info' | 'warning' | 'tip' | 'concept';
  title: string;
  content: string;
  code?: string;
}

interface InlineAnnotationsProps {
  annotations: CodeAnnotation[];
  lineHeight?: number;
}

export default function InlineAnnotations({
  annotations,
  lineHeight = 19
}: InlineAnnotationsProps) {
  const [expandedAnnotations, setExpandedAnnotations] = useState<Set<number>>(new Set());

  const toggleAnnotation = (index: number) => {
    const newExpanded = new Set(expandedAnnotations);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedAnnotations(newExpanded);
  };

  const getAnnotationColor = (type: CodeAnnotation['type']) => {
    switch (type) {
      case 'info':
        return {
          bg: 'bg-s-accent-soft',
          border: 'border-s-accent/30',
          text: 'text-s-muted',
          badge: 'bg-s-accent-soft text-s-accent'
        };
      case 'warning':
        return {
          bg: 'bg-s-warn/10',
          border: 'border-s-warn/30',
          text: 'text-s-warn',
          badge: 'bg-s-warn/10 text-s-warn'
        };
      case 'tip':
        return {
          bg: 'bg-s-ok/10',
          border: 'border-s-ok/30',
          text: 'text-s-ok',
          badge: 'bg-s-ok/10 text-s-ok'
        };
      case 'concept':
        return {
          bg: 'bg-s-accent-soft',
          border: 'border-s-accent/30',
          text: 'text-s-muted',
          badge: 'bg-s-accent-soft text-s-accent'
        };
    }
  };

  return (
    <div className="absolute right-0 top-0 w-80 h-full pointer-events-none z-10">
      <div className="relative h-full">
        {annotations.map((annotation, index) => {
          const colors = getAnnotationColor(annotation.type);
          const isExpanded = expandedAnnotations.has(index);
          const topPosition = (annotation.lineStart - 1) * lineHeight;

          return (
            <div
              key={index}
              className="absolute right-4 pointer-events-auto"
              style={{ top: `${topPosition}px` }}
            >
              <div
                className={`
                  border-2 rounded-lg shadow-lg transition-all
                  ${colors.bg} ${colors.border}
                  ${isExpanded ? 'w-80' : 'w-12'}
                `}
              >
                {!isExpanded ? (
                  <button
                    onClick={() => toggleAnnotation(index)}
                    className={`
                      w-12 h-12 flex items-center justify-center
                      ${colors.badge}
                      rounded-lg transition-colors
                      hover:opacity-80
                    `}
                    title={annotation.title}
                  >
                    <MessageSquare className="w-5 h-5" />
                  </button>
                ) : (
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 text-xs font-medium rounded ${colors.badge}`}>
                          {annotation.type.toUpperCase()}
                        </span>
                        <h4 className={`text-sm font-semibold ${colors.text}`}>
                          {annotation.title}
                        </h4>
                      </div>
                      <button
                        onClick={() => toggleAnnotation(index)}
                        className={`p-1 rounded hover:bg-black/5 ${colors.text}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-sm text-s-muted mb-3">
                      {annotation.content}
                    </p>

                    {annotation.code && (
                      <div className="bg-s-sunken rounded p-3 overflow-x-auto">
                        <pre className="text-xs text-s-text font-mono">
                          <code>{annotation.code}</code>
                        </pre>
                      </div>
                    )}

                    <div className="mt-2 flex items-center gap-2 text-xs text-s-muted">
                      <Info className="w-3 h-3" />
                      <span>
                        Line {annotation.lineStart}
                        {annotation.lineEnd && annotation.lineEnd !== annotation.lineStart && 
                          ` - ${annotation.lineEnd}`
                        }
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Sidebar Panel Version
export function AnnotationsPanel({ annotations }: { annotations: CodeAnnotation[] }) {
  const [expandedAnnotations, setExpandedAnnotations] = useState<Set<number>>(new Set([0]));

  const toggleAnnotation = (index: number) => {
    const newExpanded = new Set(expandedAnnotations);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedAnnotations(newExpanded);
  };

  const getAnnotationColor = (type: CodeAnnotation['type']) => {
    switch (type) {
      case 'info':
        return {
          icon: '💡',
          badge: 'bg-s-accent-soft text-s-accent'
        };
      case 'warning':
        return {
          icon: '⚠️',
          badge: 'bg-s-warn/10 text-s-warn'
        };
      case 'tip':
        return {
          icon: '✨',
          badge: 'bg-s-ok/10 text-s-ok'
        };
      case 'concept':
        return {
          icon: '📚',
          badge: 'bg-s-accent-soft text-s-accent'
        };
    }
  };

  return (
    <div className="space-y-2">
      <h3 className="text-[14px] font-semibold text-s-text mb-3">
        Code Explanations
      </h3>
      {annotations.map((annotation, index) => {
        const colors = getAnnotationColor(annotation.type);
        const isExpanded = expandedAnnotations.has(index);

        return (
          <div
            key={index}
            className="border border-s-line rounded-lg overflow-hidden bg-s-panel"
          >
            <button
              onClick={() => toggleAnnotation(index)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-s-raised transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{colors.icon}</span>
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <h4 className="text-[14px] font-medium text-s-text">
                      {annotation.title}
                    </h4>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded ${colors.badge}`}>
                      Line {annotation.lineStart}
                    </span>
                  </div>
                </div>
              </div>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 text-s-faint" />
              ) : (
                <ChevronDown className="w-4 h-4 text-s-faint" />
              )}
            </button>

            {isExpanded && (
              <div className="px-4 pb-4">
                <p className="text-sm text-s-muted mb-3">
                  {annotation.content}
                </p>
                {annotation.code && (
                  <div className="bg-s-sunken rounded p-3 overflow-x-auto">
                    <pre className="text-xs text-s-text font-mono">
                      <code>{annotation.code}</code>
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
