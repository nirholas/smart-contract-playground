/**
 * /import#p=...: open a project someone shared. The files are read from the
 * link's fragment, shown for review, and copied into this browser's projects
 * only when the visitor chooses to open them.
 */

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, FileCode2, FolderInput, GitFork } from 'lucide-react';
import { getProject } from '../catalog';
import { decodeShare, ShareLinkError, type SharedProject } from '../lib/shareLink';
import { useStudio } from '../store';
import { Badge, Button, ButtonLink, EmptyState, PageHeader, Skeleton } from '../ui';

type State = { status: 'loading' } | { status: 'ready'; project: SharedProject } | { status: 'error'; message: string };

export default function ImportPage() {
  const navigate = useNavigate();
  const createProject = useStudio((s) => s.createProject);
  const [state, setState] = useState<State>({ status: 'loading' });
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Open a shared project · Smart Contract Playground';
    let cancelled = false;
    decodeShare(window.location.hash).then(
      (project) => {
        if (cancelled) return;
        if (project.kind === 'repo' && !getProject(project.repoId ?? '')) {
          setState({ status: 'error', message: 'This project is a copy of a repository that is no longer in the catalog.' });
          return;
        }
        setState({ status: 'ready', project });
        setPreview(project.openFile in project.files ? project.openFile : Object.keys(project.files)[0] ?? null);
      },
      (error: unknown) => !cancelled && setState({ status: 'error', message: error instanceof ShareLinkError ? error.message : 'The link could not be read.' })
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const repo = state.status === 'ready' && state.project.repoId ? getProject(state.project.repoId) : undefined;
  const paths = useMemo(() => (state.status === 'ready' ? Object.keys(state.project.files).sort() : []), [state]);

  const openCopy = () => {
    if (state.status !== 'ready') return;
    const p = state.project;
    const saved = createProject({
      name: p.name,
      kind: p.kind,
      repoId: p.kind === 'repo' ? p.repoId : undefined,
      files: p.files,
      openFile: p.openFile || repo?.main || paths[0],
    });
    navigate(`/workspace/${saved.id}`, { replace: true });
  };

  return (
    <div className="mx-auto max-w-[860px] px-5 pb-20 pt-10">
      <PageHeader title="Open a shared project" description="Someone sent you a project from Smart Contract Playground. Look it over, then open your own copy." />

      {state.status === 'loading' && (
        <div className="mt-6 space-y-3" aria-busy="true">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {state.status === 'error' && (
        <div className="mt-6">
          <EmptyState
            icon={<AlertTriangle className="h-5 w-5" />}
            title="This link cannot be opened"
            body={state.message}
            action={
              <ButtonLink to="/" variant="primary">
                Go to the playground
              </ButtonLink>
            }
          />
        </div>
      )}

      {state.status === 'ready' && (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-s-line bg-s-panel p-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-s-accent-soft text-s-accent">
              {repo ? <GitFork className="h-5 w-5" /> : <FolderInput className="h-5 w-5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium text-s-text">{state.project.name}</p>
              <p className="text-[13px] text-s-muted">
                {repo ? (
                  <>
                    {paths.length} changed file{paths.length === 1 ? '' : 's'} on top of{' '}
                    <Link to={`/contracts/${repo.id}`} className="text-s-text underline decoration-s-line-strong underline-offset-2 hover:text-s-accent">
                      {repo.title}
                    </Link>{' '}
                    at its pinned commit
                  </>
                ) : (
                  `${paths.length} file${paths.length === 1 ? '' : 's'}, written in the browser`
                )}
              </p>
            </div>
            <Button variant="primary" onClick={openCopy}>
              Open my copy
            </Button>
          </div>
          <p className="mt-2 text-[12.5px] text-s-faint">
            Opening saves a copy in this browser only. Read the code before you deploy it anywhere with real funds.
          </p>

          {paths.length > 0 && (
            <div className="mt-6 grid min-h-[320px] overflow-hidden rounded-xl border border-s-line bg-s-panel md:grid-cols-[220px_1fr]">
              <ul className="studio-scroll max-h-[480px] overflow-y-auto border-b border-s-line py-1.5 md:border-b-0 md:border-r" aria-label="Shared files">
                {paths.map((path) => (
                  <li key={path}>
                    <button
                      type="button"
                      onClick={() => setPreview(path)}
                      aria-current={preview === path ? 'true' : undefined}
                      className={`flex w-full items-center gap-2 px-3 py-1.5 text-left font-mono text-[12px] ${preview === path ? 'bg-s-raised text-s-text' : 'text-s-muted hover:bg-s-raised/60 hover:text-s-text'}`}
                    >
                      <FileCode2 className="h-3.5 w-3.5 shrink-0 text-s-faint" />
                      <span className="truncate" title={path}>
                        {path}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="min-w-0">
                {preview && (
                  <>
                    <div className="flex items-center justify-between border-b border-s-line px-3 py-1.5">
                      <span className="truncate font-mono text-[12px] text-s-muted">{preview}</span>
                      <Badge>{state.project.files[preview].split('\n').length} lines</Badge>
                    </div>
                    <pre className="studio-scroll max-h-[440px] overflow-auto px-3 py-2 font-mono text-[12px] leading-relaxed text-s-text">{state.project.files[preview]}</pre>
                  </>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
