/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Every expert was once a beginner 📚
 */

/**
 * ChangelogPage.tsx - Version history and release notes
 */
import { useSEO } from '@/hooks/useSEO';
import { Badge, ButtonLink, PageHeader } from '@/studio/ui';

interface Release {
  version: string;
  date: string;
  highlights: string[];
  tag: 'major' | 'minor' | 'patch';
}

const releases: Release[] = [
  {
    version: 'v2.0.0',
    date: 'December 2026',
    tag: 'major',
    highlights: [
      'Contracts: 59 real open source Solidity repositories, each pinned to a commit, that you can open, build, deploy and call',
      'A workspace with Build, Deploy and Interact stages, a console and an AI assistant that proposes edits as a diff',
      'Uniswap v4 hooks deploy in one click with a PoolManager and a mined hook address',
      'Guided reads that walk through a real contract step by step',
      'A new home page, app shell and Settings page, built to new design standards',
    ]
  },
  {
    version: 'v1.7.0',
    date: 'December 2026',
    tag: 'minor',
    highlights: [
      'AI Contract Playground: describe a contract, Workers AI writes it, solc compiles it, compile errors are fixed automatically',
      'Deploy & test in IDE opens generated contracts in the Solidity IDE',
      'A real EVM in the browser: constructor arguments, payable calls, return values and revert reasons',
      'OpenZeppelin imports resolve automatically, and the compiler version follows your pragma',
      'Fixed: compiling in Chrome, which rejected the compiler on the main thread',
    ]
  },
  {
    version: 'v1.6.0',
    date: 'December 2026',
    tag: 'minor',
    highlights: [
      'Renamed to Smart Contract Playground (formerly Lyra Web3 Playground)',
      'Now hosted on Cloudflare Workers at smart-contract-playground.nirholas.workers.dev',
      'Interface translation runs on Cloudflare Workers AI and is cached at the edge',
      'Fixed: a failed translation is no longer saved as complete',
    ]
  },
  {
    version: 'v1.4.0',
    date: 'December 2024',
    tag: 'major',
    highlights: [
      'Wallet-Only Authentication - No email/password required!',
      'Market Data Integration - Live crypto prices and DeFi analytics',
      'Markets Page - Comprehensive dashboard at /markets',
      'Price Ticker - Real-time prices from CoinGecko',
      'DeFi Widgets - Protocol TVL, yields, and chain statistics',
      'Community features now use wallet connect instead of Supabase auth',
      'Added useMarketData hooks for easy integration',
      'CoinGecko API for crypto prices, trending coins, and charts',
      'DeFiLlama API for protocol TVL, yields, and chain data',
      'Improved accessibility with ARIA labels throughout',
      'Mobile bottom navigation component'
    ]
  },
  {
    version: 'v1.3.0',
    date: 'December 2024',
    tag: 'major',
    highlights: [
      'Community Features - Share your projects with the world!',
      'Explore Page - Discover projects from other developers',
      'Project Sharing - Public and unlisted visibility options',
      'Social Features - Like, comment, and fork projects',
      'Embed Code - Add shared projects to external sites',
      'Share Modal with category and tag support',
      'Project detail pages with full code viewer',
      'Comment system for project discussions',
      'Fork projects to create your own version',
      'View counts and engagement statistics',
      'Twitter sharing integration'
    ]
  },
  {
    version: 'v1.2.0',
    date: 'December 2024',
    tag: 'major',
    highlights: [
      'Code Sandbox - a browser editor with live preview for web projects',
      'Web Sandbox - Multi-file projects with HTML, CSS, JS, React, Vue, and Python support',
      'Solidity IDE - Professional smart contract development with multiple compiler versions (0.6.x-0.8.24)',
      'Unified Sandbox - All examples now feature full-stack dApp development with auto-generated frontends',
      'Device presets for responsive testing (Desktop, Tablet, Mobile)',
      'Split-pane layouts with draggable resize',
      'Console panel with log/warn/error capture',
      'Contract interaction panel - deploy, call functions, track transactions',
      'Editor settings: Theme, font size, Vim mode, auto-save, and more',
      'Keyboard shortcuts (Ctrl+S to compile/run)',
      'Export & share functionality'
    ]
  },
  {
    version: 'v1.1.0',
    date: 'December 2024',
    tag: 'minor',
    highlights: [
      'Added token consolidation tool for dust sweeping and cross-chain bridging',
      'Expanded the template library to 41 smart contracts',
      'Added 14 step-by-step tutorials covering beginner and intermediate topics',
      'Chain metadata for 8 networks: Ethereum, Base, Polygon, Avalanche, BSC, Arbitrum, Solana, Monad'
    ]
  },
  {
    version: 'v1.0.0',
    date: 'December 2024',
    tag: 'major',
    highlights: [
      'Initial release of Smart Contract Playground',
      'Interactive Solidity playground with Monaco Editor',
      'Browser-based Solidity compilation (no backend required)',
      'MetaMask wallet integration for testnet deployment',
      'Basic template library with ERC-20, ERC-721, and DeFi examples',
      'Tutorial system with interactive code blocks',
      'Dark mode support and responsive design'
    ]
  }
];

export default function ChangelogPage() {
  useSEO({
    title: 'Changelog',
    description: 'View the latest updates, new features, and improvements to Smart Contract Playground. Stay up to date with our development progress.',
    path: '/changelog'
  });

  return (
    <div className="mx-auto max-w-[920px] px-5 pb-20 pt-10 md:px-8">
      <PageHeader
        title="Changelog"
        description="What changed in each release."
        actions={<ButtonLink to="/projects">See what is next</ButtonLink>}
      />
      <ol className="divide-y divide-s-line border-t border-s-line">
        {releases.map((release) => (
          <li key={release.version} className="grid gap-3 py-7 sm:grid-cols-[160px_1fr] sm:gap-8">
            <div className="flex items-center gap-2 sm:block">
              <h2 className="text-[17px] font-semibold tabular-nums text-s-text">{release.version}</h2>
              <p className="text-[12.5px] text-s-muted sm:mt-0.5">{release.date}</p>
              <span className="ml-auto inline-block sm:ml-0 sm:mt-2">
                <Badge tone={release.tag === 'major' ? 'accent' : 'neutral'}>{release.tag}</Badge>
              </span>
            </div>
            <ul className="list-disc space-y-1.5 pl-4 text-[14px] leading-relaxed text-s-muted marker:text-s-faint">
              {release.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
