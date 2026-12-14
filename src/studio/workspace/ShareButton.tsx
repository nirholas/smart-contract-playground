/**
 * Share the open project as a link. A pinned repository that has not been
 * edited shares its /contracts/ page; a saved project packs its files into
 * the link's fragment (see lib/shareLink.ts), so nothing is uploaded.
 */

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Link2, Loader2, Share2 } from 'lucide-react';
import { LONG_LINK_CHARS, shareUrl } from '../lib/shareLink';
import { Button } from '../ui';
import type { WorkspaceModel } from './model';

export function ShareButton({ model, files, openFile }: { model: WorkspaceModel; files: Record<string, string>; openFile: string }) {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const make = async () => {
    setLink(null);
    setError(null);
    setCopied(false);
    try {
      const origin = window.location.origin;
      if (!model.saved && model.catalogProject) {
        setLink(`${origin}/contracts/${model.catalogProject.id}`);
        return;
      }
      const kind = model.saved?.kind === 'repo' && model.saved.repoId ? 'repo' : 'local';
      setLink(
        await shareUrl(origin, {
          v: 1,
          name: model.title,
          kind,
          repoId: kind === 'repo' ? model.saved?.repoId : undefined,
          files,
          openFile,
        })
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The link could not be made.');
    }
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!panel.current?.contains(e.target as Node) && !trigger.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError('Copying was blocked. Select the link and copy it by hand.');
    }
  };

  const pinned = !model.saved && model.catalogProject;
  const fileCount = Object.keys(files).length;

  return (
    <div className="relative">
      <Button
        ref={trigger}
        size="sm"
        variant="ghost"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) void make();
        }}
        title="Share a link to this project"
      >
        <Share2 className="h-3.5 w-3.5" />
        <span className="hidden md:inline">Share</span>
      </Button>
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label="Share this project"
          className="absolute right-0 top-full z-40 mt-2 w-[340px] rounded-xl border border-s-line bg-s-panel p-4 shadow-[var(--s-shadow)]"
        >
          <p className="flex items-center gap-2 text-[14px] font-medium text-s-text">
            <Link2 className="h-4 w-4 text-s-accent" />
            Share this project
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-s-muted">
            {pinned
              ? 'Anyone with the link opens this repository at the same pinned commit.'
              : model.saved?.kind === 'repo'
                ? `The link carries your ${fileCount} changed file${fileCount === 1 ? '' : 's'}; the rest load from the pinned commit. Nothing is uploaded.`
                : `The link itself holds all ${fileCount} file${fileCount === 1 ? '' : 's'}, compressed. Nothing is uploaded.`}
          </p>
          {!link && !error && (
            <p className="mt-3 flex items-center gap-2 text-[12.5px] text-s-faint">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Packing the files
            </p>
          )}
          {link && (
            <>
              <div className="mt-3 flex items-center gap-2">
                <input
                  readOnly
                  value={link}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Share link"
                  className="h-8 min-w-0 flex-1 rounded-md border border-s-line bg-s-sunken px-2 font-mono text-[11.5px] text-s-muted focus:border-s-accent focus:outline-none"
                />
                <Button size="sm" variant="primary" onClick={copy}>
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
              {!pinned && (
                <p className={`mt-2 text-[11.5px] ${link.length > LONG_LINK_CHARS ? 'text-s-warn' : 'text-s-faint'}`}>
                  {link.length.toLocaleString()} characters
                  {link.length > LONG_LINK_CHARS && '. Some chat apps cut links this long; export a .zip from Build instead if it arrives broken.'}
                </p>
              )}
            </>
          )}
          {error && <p className="mt-3 text-[12.5px] text-s-err">{error}</p>}
        </div>
      )}
    </div>
  );
}
