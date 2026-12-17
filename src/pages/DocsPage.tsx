/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Your dedication inspires others 🌠
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';
import { Button, ButtonLink, EmptyState, PageHeader, TextInput } from '@/studio/ui';
import { buttonClass } from '@/studio/buttonStyles';
import {
  BookOpen,
  Search,
  Code2,
  Shield,
  Zap,
  Wallet,
  FileCode,
  ChevronRight,
  Copy,
  CheckCircle,
  Users,
  Rocket,
  HelpCircle
} from 'lucide-react';

interface DocCategory {
  id: string;
  title: string;
  icon: React.JSX.Element;
  description: string;
  articles: DocArticle[];
}

interface DocArticle {
  id: string;
  title: string;
  description: string;
  readTime: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  content?: string;
}

const docCategories: DocCategory[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    icon: <Rocket className="w-6 h-6" />,
    description: 'New to the platform? Start here',
    articles: [
      { id: 'intro', title: 'Introduction to Smart Contract Playground', description: 'Learn what this platform can do for you', readTime: '5 min', difficulty: 'beginner' },
      { id: 'first-contract', title: 'Your First Smart Contract', description: 'Write, compile, and deploy in 10 minutes', readTime: '10 min', difficulty: 'beginner' },
      { id: 'sandbox-basics', title: 'Understanding the Sandbox', description: 'Navigate the interactive development environment', readTime: '7 min', difficulty: 'beginner' },
      { id: 'innovation-mode', title: 'Activating Innovation Mode', description: 'Unlock AI-powered features', readTime: '5 min', difficulty: 'beginner' }
    ]
  },
  {
    id: 'solidity',
    title: 'Solidity Fundamentals',
    icon: <Code2 className="w-6 h-6" />,
    description: 'Master the language of smart contracts',
    articles: [
      { id: 'solidity-basics', title: 'Solidity Syntax Basics', description: 'Variables, types, and functions', readTime: '15 min', difficulty: 'beginner' },
      { id: 'data-structures', title: 'Data Structures', description: 'Arrays, mappings, and structs', readTime: '12 min', difficulty: 'intermediate' },
      { id: 'inheritance', title: 'Contract Inheritance', description: 'Building on existing contracts', readTime: '10 min', difficulty: 'intermediate' },
      { id: 'modifiers', title: 'Function Modifiers', description: 'Access control and reusability', readTime: '8 min', difficulty: 'intermediate' },
      { id: 'events', title: 'Events and Logging', description: 'Communicate with the frontend', readTime: '10 min', difficulty: 'intermediate' }
    ]
  },
  {
    id: 'security',
    title: 'Smart Contract Security',
    icon: <Shield className="w-6 h-6" />,
    description: 'Build secure, auditable contracts',
    articles: [
      { id: 'common-vulnerabilities', title: 'Common Vulnerabilities', description: 'Top 10 smart contract security issues', readTime: '20 min', difficulty: 'intermediate' },
      { id: 'reentrancy', title: 'Reentrancy Attacks Explained', description: 'How they work and how to prevent them', readTime: '15 min', difficulty: 'advanced' },
      { id: 'access-control', title: 'Access Control Patterns', description: 'Secure your contract functions', readTime: '12 min', difficulty: 'intermediate' },
      { id: 'audit-checklist', title: 'Security Audit Checklist', description: 'Pre-deployment security review', readTime: '10 min', difficulty: 'advanced' }
    ]
  },
  {
    id: 'gas-optimization',
    title: 'Gas Optimization',
    icon: <Zap className="w-6 h-6" />,
    description: 'Write efficient, cost-effective code',
    articles: [
      { id: 'gas-basics', title: 'Understanding Gas', description: 'How Ethereum pricing works', readTime: '10 min', difficulty: 'beginner' },
      { id: 'storage-optimization', title: 'Storage Optimization', description: 'Reduce costly storage operations', readTime: '15 min', difficulty: 'intermediate' },
      { id: 'loop-optimization', title: 'Optimizing Loops', description: 'Avoid expensive iterations', readTime: '12 min', difficulty: 'intermediate' },
      { id: 'packed-storage', title: 'Packed Storage', description: 'Advanced variable packing', readTime: '10 min', difficulty: 'advanced' }
    ]
  },
  {
    id: 'defi',
    title: 'DeFi Development',
    icon: <Wallet className="w-6 h-6" />,
    description: 'Build decentralized finance applications',
    articles: [
      { id: 'defi-intro', title: 'Introduction to DeFi', description: 'Understand the DeFi ecosystem', readTime: '15 min', difficulty: 'beginner' },
      { id: 'token-creation', title: 'Creating ERC-20 Tokens', description: 'Build your own fungible token', readTime: '20 min', difficulty: 'intermediate' },
      { id: 'liquidity-pools', title: 'Liquidity Pools', description: 'How AMMs work', readTime: '18 min', difficulty: 'advanced' },
      { id: 'yield-farming', title: 'Yield Farming Mechanics', description: 'Staking and rewards', readTime: '15 min', difficulty: 'advanced' }
    ]
  },
  {
    id: 'templates',
    title: 'Templates & Playground',
    icon: <FileCode className="w-6 h-6" />,
    description: 'How to use contract templates and the interactive playground',
    articles: [
      { id: 'using-templates', title: 'Using Contract Templates', description: 'Browse, customize, and deploy templates', readTime: '8 min', difficulty: 'beginner' },
      { id: 'deploy-testnets', title: 'Deploying to Testnets', description: 'Guide to deploying contracts to Sepolia, Mumbai, and other testnets', readTime: '10 min', difficulty: 'intermediate' },
      { id: 'tutorials-guide', title: 'Following Tutorials', description: 'How tutorial progress and checkpoints work', readTime: '6 min', difficulty: 'beginner' },
      { id: 'contributing-docs', title: 'Contributing to Docs & Templates', description: 'How to submit improvements and new templates', readTime: '6 min', difficulty: 'beginner' }
    ]
  }
];

const quickLinks = [
  { title: 'Quick Start Guide', path: '/docs/getting-started/intro', icon: <Rocket /> },
  { title: 'API Reference', path: '/docs/api', icon: <FileCode /> },
  { title: 'Example Contracts', path: '/examples', icon: <Code2 /> },
  { title: 'FAQ', path: '/faq', icon: <HelpCircle /> }
];

const STARTERS = [
  {
    title: 'Simple token',
    code: `pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MyToken is ERC20 {
    constructor() ERC20("MyToken", "MTK") {
        _mint(msg.sender, 1000000 * 10 ** decimals());
    }
}`,
  },
  {
    title: 'Simple NFT',
    code: `pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";

contract MyNFT is ERC721 {
    uint256 private _tokenIdCounter;

    constructor() ERC721("MyNFT", "MNFT") {}

    function mint() public {
        _safeMint(msg.sender, _tokenIdCounter++);
    }
}`,
  },
];

export default function DocsPage() {
  useSEO({
    title: 'Documentation',
    description: 'Comprehensive documentation for Smart Contract Playground. Learn Solidity, smart contract development, DeFi protocols, NFT standards, and more.',
    path: '/docs'
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filteredCategories = docCategories.filter(category => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      category.title.toLowerCase().includes(query) ||
      category.articles.some(article => 
        article.title.toLowerCase().includes(query) ||
        article.description.toLowerCase().includes(query)
      )
    );
  });

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-20 pt-10 md:px-8">
      <PageHeader
        title="Docs"
        description="How the playground works, and the Solidity, security and gas topics behind it."
      />

      <div className="mb-8 max-w-xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-s-faint" aria-hidden="true" />
          <TextInput
            type="search"
            aria-label="Search documentation"
            placeholder="Search documentation"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <nav aria-label="Quick links" className="mb-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className="flex items-center gap-2.5 rounded-xl border border-s-line bg-s-panel px-4 py-3 text-[13.5px] font-medium text-s-text transition-colors hover:border-s-line-strong hover:bg-s-raised/60"
          >
            <span className="text-s-accent [&>svg]:h-4 [&>svg]:w-4" aria-hidden="true">{link.icon}</span>
            {link.title}
          </Link>
        ))}
      </nav>

      {filteredCategories.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title="No articles match"
          body="Try another word, or ask the question on GitHub."
          action={<Button onClick={() => setSearchQuery('')}>Clear search</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category) => (
            <section key={category.id} aria-labelledby={`docs-${category.id}`} className="overflow-hidden rounded-xl border border-s-line bg-s-panel">
              <div className="border-b border-s-line p-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-s-accent-soft text-s-accent [&>svg]:h-4 [&>svg]:w-4" aria-hidden="true">
                    {category.icon}
                  </span>
                  <h2 id={`docs-${category.id}`} className="text-[15px] font-semibold text-s-text">{category.title}</h2>
                </div>
                <p className="mt-2 text-[13px] text-s-muted">{category.description}</p>
              </div>
              <ul className="divide-y divide-s-line">
                {category.articles.slice(0, 4).map((article) => (
                  <li key={article.id}>
                    <Link to={`/docs/${category.id}/${article.id}`} className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-s-raised/60">
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-medium text-s-text">{article.title}</span>
                        <span className="block text-[12px] text-s-muted">{article.difficulty} · {article.readTime}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-s-faint" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              {category.articles.length > 4 && (
                <Link to={`/docs/${category.id}`} className="block border-t border-s-line px-4 py-2.5 text-[13px] font-medium text-s-accent transition-colors hover:bg-s-raised/60">
                  All {category.articles.length} articles
                </Link>
              )}
            </section>
          ))}
        </div>
      )}

      <h2 className="mb-3 mt-12 text-[15px] font-semibold text-s-text">Starter contracts</h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {STARTERS.map((starter) => (
          <div key={starter.title} className="overflow-hidden rounded-xl border border-s-line bg-s-sunken">
            <div className="flex items-center justify-between border-b border-s-line bg-s-panel py-1.5 pl-4 pr-2">
              <span className="text-[13px] font-medium text-s-text">{starter.title}</span>
              <Button variant="ghost" size="sm" onClick={() => copyCode(starter.code)} aria-label={`Copy ${starter.title}`}>
                {copiedCode === starter.code ? <CheckCircle className="h-3.5 w-3.5 text-s-ok" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCode === starter.code ? 'Copied' : 'Copy'}
              </Button>
            </div>
            <pre className="studio-scroll overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-s-text">
              <code>{starter.code}</code>
            </pre>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-col gap-4 rounded-xl border border-s-line bg-s-panel p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-s-text">Can't find what you need?</h2>
          <p className="mt-1 text-[13.5px] text-s-muted">Ask in GitHub Discussions, or check the common questions first.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <ButtonLink to="/faq">Read the FAQ</ButtonLink>
          <a href="https://github.com/nirholas/smart-contract-playground/discussions" target="_blank" rel="noopener noreferrer" className={buttonClass('primary')}>
            Ask on GitHub
          </a>
        </div>
      </div>
    </div>
  );
}
