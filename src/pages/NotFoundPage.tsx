import { Link, useLocation } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';

/** Shown for any path that matches no route. The Worker answers these with HTTP 404. */
export default function NotFoundPage() {
  const { pathname } = useLocation();

  useSEO({
    title: 'Page not found',
    description: 'This page does not exist. Open the Smart Contract Playground home page to write, compile and deploy Solidity in your browser.',
  });

  return (
    <section className="container mx-auto px-4 py-24 text-center" aria-labelledby="not-found-title">
      <p className="text-sm font-semibold uppercase tracking-wide text-s-muted">Error 404</p>
      <h1 id="not-found-title" className="mt-2 text-[28px] tracking-tight font-semibold text-s-text">
        Page not found
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-s-muted">
        Nothing lives at <code className="break-all rounded bg-s-raised px-1.5 py-0.5 text-sm">{pathname}</code>.
        Check the address, or pick up from one of these.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="bg-s-accent text-s-accent-ink rounded-lg px-5 py-2.5 font-semibold transition-colors hover:bg-s-accent/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-s-accent"
        >
          Home
        </Link>
        <Link
          to="/ide"
          className="rounded-lg border border-s-line px-5 py-2.5 font-semibold text-s-text transition-colors hover:bg-s-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-s-accent"
        >
          Open the IDE
        </Link>
        <Link
          to="/tutorials"
          className="rounded-lg border border-s-line px-5 py-2.5 font-semibold text-s-text transition-colors hover:bg-s-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-s-accent"
        >
          Browse tutorials
        </Link>
      </div>
    </section>
  );
}
