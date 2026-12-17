/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 You're doing incredible things 🎯
 */

import { useSearchParams, Link } from 'react-router-dom';
import { ArrowRight, FileCode, Globe } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import WebSandbox from '@/components/Sandbox/WebSandbox';
import SoliditySandbox from '@/components/Sandbox/SoliditySandbox';
import { PageHeader } from '@/studio/ui';

const SANDBOXES = [
  {
    type: 'solidity',
    title: 'Solidity IDE',
    icon: FileCode,
    description: 'Write contracts, compile them with solc and deploy to the in-browser EVM or through your wallet.',
    features: ['Choice of compiler version', 'Deploy to the browser EVM, a testnet or mainnet', 'Call functions and read results', 'Transaction history with gas', 'ABI and bytecode export'],
  },
  {
    type: 'web',
    title: 'Web sandbox',
    icon: Globe,
    description: 'Build a page or a dApp frontend with several files and a live preview.',
    features: ['HTML, CSS, JavaScript and TypeScript', 'React and Vue', 'Python with Pyodide', 'Console output next to the preview', 'Export and share projects'],
  },
];

export default function SandboxPage() {
  useSEO({
    title: 'IDE - Online Solidity & Web Development',
    description: 'Free browser-based IDE for Solidity and web development. Compile smart contracts, deploy to testnets, and build full-stack dApps with live preview.',
    path: '/ide'
  });

  const [searchParams] = useSearchParams();
  const type = searchParams.get('type');

  if (type === 'web') return <WebSandbox />;
  if (type === 'solidity') return <SoliditySandbox />;

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-20 pt-10 md:px-8">
      <PageHeader title="Full IDE" description="Pick an editor. Both run in this tab, with nothing to install." />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {SANDBOXES.map(({ type: target, title, icon: Icon, description, features }) => (
          <Link
            key={target}
            to={`/ide?type=${target}`}
            className="group flex flex-col rounded-xl border border-s-line bg-s-panel p-5 transition-colors hover:border-s-line-strong hover:bg-s-raised/60"
          >
            <span className="mb-3 flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-s-accent-soft text-s-accent">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="flex-1 text-[17px] font-semibold text-s-text">{title}</h2>
              <ArrowRight className="h-4 w-4 text-s-faint transition-colors group-hover:text-s-accent" aria-hidden="true" />
            </span>
            <p className="text-[13.5px] text-s-muted">{description}</p>
            <ul className="mt-4 list-disc space-y-1 pl-4 text-[13px] text-s-muted marker:text-s-faint">
              {features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </Link>
        ))}
      </div>
    </div>
  );
}
