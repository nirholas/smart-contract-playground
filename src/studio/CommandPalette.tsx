/**
 * Ctrl+K (Cmd+K on macOS): jump to any page, contract, guide or saved
 * project, or run a studio action, by typing a few letters of it.
 * Matching is fuzzy (letters in order), ranked by how tightly they match.
 */

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Boxes, CornerDownLeft, FileCode2, FolderOpen, Moon, Plus, Search, Settings, Sun, Upload } from 'lucide-react';
import { cn } from '../utils/helpers';
import { useThemeStore } from '../stores/themeStore';
import { catalog } from './catalog';
import { GUIDES } from './guides/data';
import { useStudio } from './store';

export interface Command {
  id: string;
  title: string;
  hint?: string;
  group: 'Actions' | 'Your projects' | 'Contracts' | 'Guides' | 'Pages';
  icon: ReactNode;
  keywords?: string;
  run: () => void;
}

/**
 * Score a fuzzy match of `query` against `text`: null when the letters do not
 * all appear in order; otherwise higher for contiguous runs, word starts and
 * an early first match.
 */
export function fuzzyScore(query: string, text: string): number | null {
  const q = query.toLowerCase().replace(/\s+/g, '');
  if (!q) return 0;
  const t = text.toLowerCase();
  let score = 0;
  let ti = 0;
  let run = 0;
  let first = -1;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found === -1) return null;
    if (first === -1) first = found;
    run = found === ti ? run + 1 : 1;
    score += run * 2;
    const prev = t[found - 1];
    if (found === 0 || prev === ' ' || prev === '-' || prev === '/' || prev === '.' || prev === '_') score += 4;
    ti = found + 1;
  }
  if (t.includes(q)) score += 10;
  return score - first * 0.25 - t.length * 0.02;
}

const PAGES: { to: string; title: string; keywords?: string }[] = [
  { to: '/', title: 'Home' },
  { to: '/contracts', title: 'Contracts', keywords: 'catalog repositories' },
  { to: '/tutorials', title: 'Tutorials', keywords: 'guides learn' },
  { to: '/settings', title: 'Settings', keywords: 'compiler optimizer editor preferences' },
  { to: '/ide', title: 'Full IDE', keywords: 'sandbox legacy' },
  { to: '/playground', title: 'AI contract generator', keywords: 'generate ai' },
  { to: '/examples', title: 'Examples' },
  { to: '/learn', title: 'Challenges', keywords: 'learning' },
  { to: '/docs', title: 'Docs', keywords: 'documentation reference' },
  { to: '/faq', title: 'FAQ', keywords: 'questions help' },
  { to: '/changelog', title: 'Changelog', keywords: 'release notes' },
];

const ICON = 'h-4 w-4';

export function CommandPalette() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  const projects = useStudio((s) => s.projects);
  const setNewProjectOpen = useStudio((s) => s.setNewProjectOpen);
  const { mode, toggleTheme } = useThemeStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Monaco uses Ctrl+K as a chord prefix (Ctrl+K Ctrl+C and so on); leave it there.
      const inEditor = (e.target as HTMLElement | null)?.closest?.('.monaco-editor');
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k' && !inEditor) {
        e.preventDefault();
        setOpen((o) => {
          if (!o) restore.current = document.activeElement as HTMLElement | null;
          return !o;
        });
      }
    };
    const onOpen = () => {
      restore.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('studio:command-palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('studio:command-palette', onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setIndex(0);
      window.setTimeout(() => input.current?.focus(), 0);
    } else {
      restore.current?.focus?.();
    }
  }, [open]);

  const commands = useMemo<Command[]>(() => {
    const go = (to: string) => () => navigate(to);
    const out: Command[] = [
      { id: 'new', title: 'New project', hint: 'Template, repository or AI', group: 'Actions', icon: <Plus className={ICON} />, keywords: 'create start blank', run: () => setNewProjectOpen(true) },
      {
        id: 'theme',
        title: mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
        group: 'Actions',
        icon: mode === 'dark' ? <Sun className={ICON} /> : <Moon className={ICON} />,
        keywords: 'theme appearance dark light mode',
        run: toggleTheme,
      },
      { id: 'import', title: 'Restore projects from a backup', hint: 'Settings › Your data', group: 'Actions', icon: <Upload className={ICON} />, keywords: 'import backup restore json', run: go('/settings#data') },
    ];
    for (const p of projects) {
      out.push({ id: `project:${p.id}`, title: p.name, hint: `${Object.keys(p.files).length} files`, group: 'Your projects', icon: <FolderOpen className={ICON} />, run: go(`/workspace/${p.id}`) });
    }
    for (const p of catalog.projects) {
      out.push({ id: `contract:${p.id}`, title: p.title, hint: p.repo, group: 'Contracts', icon: <FileCode2 className={ICON} />, keywords: `${p.topics.join(' ')} ${p.category}`, run: go(`/contracts/${p.id}`) });
    }
    for (const g of GUIDES) {
      out.push({ id: `guide:${g.id}`, title: g.title, group: 'Guides', icon: <BookOpen className={ICON} />, keywords: 'tutorial guide', run: go(`/guides/${g.id}`) });
    }
    for (const p of PAGES) {
      out.push({
        id: `page:${p.to}`,
        title: p.title,
        hint: p.to,
        group: 'Pages',
        icon: p.to === '/settings' ? <Settings className={ICON} /> : p.to === '/contracts' ? <Boxes className={ICON} /> : <Search className={ICON} />,
        keywords: p.keywords,
        run: go(p.to),
      });
    }
    return out;
  }, [projects, mode, navigate, setNewProjectOpen, toggleTheme]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) {
      const featured = commands.filter((c) => c.group === 'Actions' || c.group === 'Your projects' || c.group === 'Pages');
      return featured.slice(0, 40);
    }
    return commands
      .map((c) => {
        const title = fuzzyScore(q, c.title);
        const extra = fuzzyScore(q, `${c.hint ?? ''} ${c.keywords ?? ''}`);
        const score = title !== null ? title + 5 : extra !== null ? extra - 5 : null;
        return { c, score };
      })
      .filter((r): r is { c: Command; score: number } => r.score !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 40)
      .map((r) => r.c);
  }, [commands, query]);

  useEffect(() => setIndex(0), [query]);
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  if (!open) return null;

  const run = (c: Command | undefined) => {
    if (!c) return;
    restore.current = null;
    setOpen(false);
    c.run();
  };

  let lastGroup = '';
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]" role="presentation">
      <button type="button" aria-label="Close command palette" className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="relative w-full max-w-[580px] overflow-hidden rounded-2xl border border-s-line-strong bg-s-panel shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-s-line px-4">
          <Search className="h-4 w-4 shrink-0 text-s-faint" />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setIndex((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setIndex((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                run(results[index]);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setOpen(false);
              }
            }}
            placeholder="Search contracts, guides, projects and actions"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-activedescendant={results[index] ? `cmd-${index}` : undefined}
            aria-autocomplete="list"
            className="h-12 min-w-0 flex-1 bg-transparent text-[15px] text-s-text placeholder:text-s-faint focus:outline-none"
          />
          <kbd className="rounded border border-s-line px-1.5 py-0.5 font-mono text-[10.5px] text-s-faint">Esc</kbd>
        </div>
        <ul ref={list} id="command-results" role="listbox" aria-label="Results" className="studio-scroll max-h-[min(420px,60vh)] overflow-y-auto p-1.5">
          {results.length === 0 && <li className="px-3 py-8 text-center text-[13px] text-s-muted">Nothing matches “{query}”.</li>}
          {results.map((c, i) => {
            const header = c.group !== lastGroup ? c.group : null;
            lastGroup = c.group;
            return (
              <li key={c.id} role="presentation">
                {header && <p className="px-2.5 pb-1 pt-2.5 text-[11px] font-medium uppercase tracking-wide text-s-faint">{header}</p>}
                <div
                  id={`cmd-${i}`}
                  role="option"
                  aria-selected={i === index}
                  data-index={i}
                  onMouseMove={() => i !== index && setIndex(i)}
                  onClick={() => run(c)}
                  className={cn('flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2', i === index ? 'bg-s-accent-soft text-s-text' : 'text-s-muted')}
                >
                  <span className={cn('shrink-0', i === index ? 'text-s-accent' : 'text-s-faint')}>{c.icon}</span>
                  <span className="min-w-0 flex-1 truncate text-[14px] text-s-text">{c.title}</span>
                  {c.hint && <span className="hidden max-w-[40%] truncate font-mono text-[11.5px] text-s-faint sm:block">{c.hint}</span>}
                  {i === index && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-s-accent" />}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-s-line px-4 py-2 text-[11.5px] text-s-faint">
          <span>↑↓ to move</span>
          <span>Enter to open</span>
          <span className="ml-auto">{results.length} result{results.length === 1 ? '' : 's'}</span>
        </div>
      </div>
    </div>
  );
}

/** Open the palette from a button. */
export function openCommandPalette(): void {
  window.dispatchEvent(new Event('studio:command-palette'));
}
