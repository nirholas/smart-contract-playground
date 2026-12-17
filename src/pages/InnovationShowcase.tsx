/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Every semicolon has a purpose 😊
 */

import { Link } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';
import { ArrowRight, Brain, Globe, History, Info, Shield, Users, Zap } from 'lucide-react';
import { ButtonLink, PageHeader } from '@/studio/ui';

export default function InnovationShowcase() {
  useSEO({
    title: 'Innovation Lab',
    description: 'Experimental concept demos: AI Code Whisperer, Contract Time Machine, Exploit Lab, Gas Pattern Scanner, and Cross-Chain DreamWeaver.',
    path: '/innovation'
  });

  const features = [
    {
      icon: <Brain className="h-4 w-4" />,
      title: 'AI Code Whisperer',
      description: 'Rule-based checks that run as you type and flag a few well-known vulnerability and gas patterns. No AI model is called and the voice control is simulated.',
      stats: ['Rule-based', 'Simulated voice', 'Not an audit'],
      link: '/innovation/ai-whisperer'
    },
    {
      icon: <History className="h-4 w-4" />,
      title: 'Contract Time Machine',
      description: 'Save snapshots of your code, restore or fork them, and run a scripted what-if simulation. Snapshots stay in your browser and the simulated outcomes are random.',
      stats: ['Snapshots', 'Forks', 'Simulated outcomes'],
      link: '/innovation/time-machine'
    },
    {
      icon: <Shield className="h-4 w-4" />,
      title: 'Ethical Exploit Lab',
      description: 'Step through six simulated attack scenarios such as reentrancy, overflow and flash loans. A keyword scan picks the scenarios, and outcomes are scripted and random. Nothing runs against a real contract.',
      stats: ['6 scenarios', 'Simulation', 'Educational'],
      link: '/innovation/exploit-lab'
    },
    {
      icon: <Users className="h-4 w-4" />,
      title: 'Collaborative Arena',
      description: 'Work through three challenges with scripted AI teammates. The teammates post canned suggestions and test results are random, so it is a UI demo of the idea.',
      stats: ['3 challenges', 'Scripted teammates', 'In-app points'],
      link: '/innovation/arena'
    },
    {
      icon: <Zap className="h-4 w-4" />,
      title: 'Gas Pattern Scanner',
      description: 'Counts gas-heavy patterns in your Solidity (storage mappings, loops, external calls) with pattern matching and lists the usual fixes. It does not measure or predict gas.',
      stats: ['Heuristic', 'Pattern matching', 'No gas numbers'],
      link: '/innovation/gas-oracle'
    },
    {
      icon: <Globe className="h-4 w-4" />,
      title: 'Cross-Chain Dream Weaver',
      description: 'A simulated multi-chain rollout across 8 networks with illustrative cost estimates. Nothing is sent on chain; real deploys happen in the Solidity IDE.',
      stats: ['8 networks modelled', 'Simulation', 'No wallet needed'],
      link: '/innovation/cross-chain'
    }
  ];

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-20 pt-10 md:px-8">
      <PageHeader
        title="Innovation lab"
        description="Six small experiments for learning smart contracts. Each card says what its code really does."
        actions={<ButtonLink to="/sandbox">Open sandbox</ButtonLink>}
      />

      <p className="mb-6 flex gap-2.5 rounded-xl border border-s-line bg-s-panel px-4 py-3 text-[13.5px] text-s-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-s-warn" aria-hidden="true" />
        <span>
          These are concept demos. They use keyword checks and scripted simulations, with no AI model calls and no wallet. For real compiles and deploys, use the{' '}
          <Link to="/ide?type=solidity" className="text-s-text underline underline-offset-2 hover:text-s-accent">Solidity IDE</Link>.
        </span>
      </p>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {features.map((feature) => (
          <Link
            key={feature.link}
            to={feature.link}
            className="group flex flex-col rounded-xl border border-s-line bg-s-panel p-5 transition-colors hover:border-s-line-strong hover:bg-s-raised/60"
          >
            <span className="mb-3 flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-s-accent-soft text-s-accent" aria-hidden="true">
                {feature.icon}
              </span>
              <h2 className="flex-1 text-[15px] font-medium text-s-text">{feature.title}</h2>
              <ArrowRight className="h-4 w-4 text-s-faint transition-colors group-hover:text-s-accent" aria-hidden="true" />
            </span>
            <span className="flex-1 text-[13.5px] leading-relaxed text-s-muted">{feature.description}</span>
            <span className="mt-3 text-[12px] text-s-muted">{feature.stats.join(' · ')}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
