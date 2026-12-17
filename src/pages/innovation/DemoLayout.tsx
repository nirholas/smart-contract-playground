/**
 * The shared frame for the innovation lab demos: header, an editable contract
 * next to the demo panel, the activity log and notes on what the demo does.
 */

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Info } from 'lucide-react';
import { Badge } from '@/studio/ui';

export interface DemoLog {
  type: string;
  message: string;
  timestamp: number;
}

const LOG_TONES: Record<string, string> = {
  error: 'text-s-err',
  warning: 'text-s-warn',
  success: 'text-s-ok',
};

export function DemoLayout({
  title,
  description,
  notice,
  codeTitle,
  codeHint,
  code,
  onCodeChange,
  logs,
  notes = [],
  children,
  footer,
}: {
  title: string;
  description: string;
  notice?: string;
  codeTitle: string;
  codeHint: string;
  code: string;
  onCodeChange: (code: string) => void;
  logs: DemoLog[];
  notes?: { title: string; body: string }[];
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-20 pt-10 md:px-8">
      <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-[13px] text-s-muted">
        <Link to="/innovation" className="hover:text-s-text">
          Innovation lab
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-s-faint" aria-hidden="true" />
        <span aria-current="page">{title}</span>
      </nav>
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[28px] font-semibold tracking-tight text-s-text">{title}</h1>
          <Badge tone="warn">Concept demo</Badge>
        </div>
        <p className="mt-1.5 max-w-2xl text-[15px] text-s-muted">{description}</p>
      </div>

      {notice && (
        <p className="mb-4 flex gap-2.5 rounded-xl border border-s-line bg-s-panel px-4 py-3 text-[13.5px] text-s-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-s-warn" aria-hidden="true" />
          {notice}
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <section aria-labelledby="demo-code" className="overflow-hidden rounded-xl border border-s-line bg-s-panel">
          <div className="border-b border-s-line px-4 py-3">
            <h2 id="demo-code" className="text-[14px] font-medium text-s-text">{codeTitle}</h2>
            <p className="text-[12.5px] text-s-muted">{codeHint}</p>
          </div>
          <textarea
            aria-labelledby="demo-code"
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
            className="studio-scroll block h-[480px] w-full resize-none bg-s-sunken p-4 font-mono text-[12.5px] leading-relaxed text-s-text focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-s-accent"
            spellCheck={false}
          />
        </section>
        <div className="overflow-hidden rounded-xl border border-s-line bg-s-panel">{children}</div>
      </div>

      {logs.length > 0 && (
        <section aria-labelledby="demo-log" className="mt-3 overflow-hidden rounded-xl border border-s-line bg-s-panel">
          <h2 id="demo-log" className="border-b border-s-line px-4 py-2.5 text-[13px] font-medium text-s-text">Activity</h2>
          <ul className="studio-scroll max-h-48 space-y-1 overflow-y-auto bg-s-sunken px-4 py-3 font-mono text-[12px]">
            {logs.slice(-10).reverse().map((log, i) => (
              <li key={`${log.timestamp}-${i}`} className={LOG_TONES[log.type] ?? 'text-s-muted'}>
                {log.message}
              </li>
            ))}
          </ul>
        </section>
      )}

      {notes.length > 0 && (
        <dl className="mt-10 grid gap-x-8 gap-y-5 border-t border-s-line pt-6 md:grid-cols-3">
          {notes.map((note) => (
            <div key={note.title}>
              <dt className="text-[14px] font-medium text-s-text">{note.title}</dt>
              <dd className="mt-1 text-[13px] leading-relaxed text-s-muted">{note.body}</dd>
            </div>
          ))}
        </dl>
      )}
      {footer}
    </div>
  );
}
