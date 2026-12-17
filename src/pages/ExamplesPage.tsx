/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Small steps lead to big achievements 🏔️
 */

import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';
import { Badge, Button, ButtonLink, EmptyState, PageHeader, Segmented, TextInput } from '@/studio/ui';
import { 
  Search, 
  Wallet, 
  FileCode, 
  Coins, 
  Image, 
  ArrowRight,
  ArrowRightLeft,
  Brain,
  Sparkles,
  Grid3X3,
  List,
  Play,
  Code2
} from 'lucide-react';

interface Example {
  id: string;
  title: string;
  description: string;
  category: 'web3' | 'ai' | 'defi' | 'nft';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  icon: typeof Wallet;
}

const examples: Example[] = [
  // Web3 Basics
  {
    id: 'wallet-connect',
    title: 'Wallet Connection',
    description: 'Learn how to connect MetaMask and other wallets to your dApp',
    category: 'web3',
    difficulty: 'beginner',
    tags: ['MetaMask', 'ethers.js', 'Wallet'],
    icon: Wallet
  },
  {
    id: 'smart-contract',
    title: 'Smart Contract Interaction',
    description: 'Read and write data to deployed smart contracts',
    category: 'web3',
    difficulty: 'beginner',
    tags: ['Contracts', 'ABI', 'ethers.js'],
    icon: FileCode
  },
  {
    id: 'transaction',
    title: 'Send Transactions',
    description: 'Send ETH and handle transaction lifecycle',
    category: 'web3',
    difficulty: 'beginner',
    tags: ['Transactions', 'Gas', 'Signing'],
    icon: ArrowRightLeft
  },
  {
    id: 'events',
    title: 'Contract Events',
    description: 'Listen to and filter blockchain events in real-time',
    category: 'web3',
    difficulty: 'intermediate',
    tags: ['Events', 'Logs', 'WebSocket'],
    icon: Sparkles
  },
  // Tokens & DeFi
  {
    id: 'erc20-token',
    title: 'ERC-20 Tokens',
    description: 'Create and interact with fungible tokens',
    category: 'defi',
    difficulty: 'intermediate',
    tags: ['ERC-20', 'Tokens', 'Transfer'],
    icon: Coins
  },
  {
    id: 'token-swap',
    title: 'Token Swaps',
    description: 'Build a simple token swap interface',
    category: 'defi',
    difficulty: 'advanced',
    tags: ['DEX', 'Swap', 'Liquidity'],
    icon: ArrowRightLeft
  },
  {
    id: 'staking',
    title: 'Staking Contract',
    description: 'Implement token staking with rewards',
    category: 'defi',
    difficulty: 'advanced',
    tags: ['Staking', 'Rewards', 'DeFi'],
    icon: Coins
  },
  // NFTs
  {
    id: 'nft-minting',
    title: 'NFT Minting',
    description: 'Create and mint ERC-721 NFTs',
    category: 'nft',
    difficulty: 'intermediate',
    tags: ['ERC-721', 'NFT', 'Minting'],
    icon: Image
  },
  {
    id: 'nft-gallery',
    title: 'NFT Gallery',
    description: 'Display NFT collections with metadata',
    category: 'nft',
    difficulty: 'intermediate',
    tags: ['NFT', 'Metadata', 'Gallery'],
    icon: Grid3X3
  },
  {
    id: 'nft-marketplace',
    title: 'NFT Marketplace',
    description: 'Build a basic NFT trading platform',
    category: 'nft',
    difficulty: 'advanced',
    tags: ['Marketplace', 'Trading', 'Escrow'],
    icon: Image
  },
  // AI Examples
  {
    id: 'ai-assistant',
    title: 'AI Code Assistant',
    description: 'AI-powered help for smart contract development',
    category: 'ai',
    difficulty: 'intermediate',
    tags: ['AI', 'Assistant', 'Code'],
    icon: Brain
  },
  {
    id: 'ai-audit',
    title: 'AI Security Audit',
    description: 'Automated vulnerability detection for contracts',
    category: 'ai',
    difficulty: 'advanced',
    tags: ['AI', 'Security', 'Audit'],
    icon: Brain
  },
  // Advanced
  {
    id: 'multi-sig',
    title: 'Multi-Signature Wallet',
    description: 'Build a multi-sig wallet requiring multiple approvals',
    category: 'web3',
    difficulty: 'advanced',
    tags: ['Multi-sig', 'Security', 'Wallet'],
    icon: Wallet
  },
  {
    id: 'dao-voting',
    title: 'DAO Voting',
    description: 'Implement on-chain governance and voting',
    category: 'web3',
    difficulty: 'advanced',
    tags: ['DAO', 'Governance', 'Voting'],
    icon: FileCode
  },
  {
    id: 'cross-chain',
    title: 'Cross-Chain Bridge',
    description: 'Bridge assets between different blockchains',
    category: 'defi',
    difficulty: 'advanced',
    tags: ['Bridge', 'Cross-chain', 'Interoperability'],
    icon: ArrowRightLeft
  }
];

const categories = [
  { id: 'all', label: 'All Examples', icon: Grid3X3 },
  { id: 'web3', label: 'Web3 Basics', icon: Wallet },
  { id: 'defi', label: 'DeFi & Tokens', icon: Coins },
  { id: 'nft', label: 'NFTs', icon: Image },
  { id: 'ai', label: 'AI Integration', icon: Brain }
];

const difficulties = [
  { id: 'all', label: 'All Levels' },
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' }
];

export default function ExamplesPage() {
  useSEO({
    title: 'Examples',
    description: 'Explore working code examples for Web3 development. Token swaps, NFT minting, DAO governance, wallet connections, and more - all with live previews.',
    path: '/examples'
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredExamples = useMemo(() => {
    return examples.filter(example => {
      // Search filter
      const matchesSearch = searchQuery === '' || 
        example.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        example.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        example.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // Category filter
      const matchesCategory = selectedCategory === 'all' || example.category === selectedCategory;
      
      // Difficulty filter
      const matchesDifficulty = selectedDifficulty === 'all' || example.difficulty === selectedDifficulty;
      
      return matchesSearch && matchesCategory && matchesDifficulty;
    });
  }, [searchQuery, selectedCategory, selectedDifficulty]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedDifficulty('all');
  };

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-20 pt-10 md:px-8">
      <PageHeader
        title="Examples"
        description="Runnable Web3 examples with editable code and a live preview."
        actions={
          <ButtonLink to="/sandbox" variant="primary">
            <Play className="h-4 w-4" />
            Open sandbox
          </ButtonLink>
        }
      />

      <div className="mb-3 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-s-faint" aria-hidden="true" />
          <TextInput
            type="search"
            aria-label="Search examples"
            placeholder="Search examples"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-3">
          <select
            aria-label="Level"
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="h-9 flex-1 rounded-lg border border-s-line bg-s-panel px-3 text-sm text-s-text hover:border-s-line-strong sm:flex-none"
          >
            {difficulties.map(diff => (
              <option key={diff.id} value={diff.id}>{diff.label}</option>
            ))}
          </select>
          <Segmented
            label="View"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: 'grid', label: <Grid3X3 className="h-4 w-4" aria-label="Grid" /> },
              { value: 'list', label: <List className="h-4 w-4" aria-label="List" /> },
            ]}
          />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-1.5" role="group" aria-label="Category">
        {categories.map(cat => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={selectedCategory === cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium transition-colors ${
              selectedCategory === cat.id
                ? 'border-s-accent/30 bg-s-accent-soft text-s-accent'
                : 'border-s-line bg-s-panel text-s-muted hover:bg-s-raised hover:text-s-text'
            }`}
          >
            <cat.icon className="h-3.5 w-3.5" aria-hidden="true" />
            {cat.label}
          </button>
        ))}
      </div>

      <p className="mb-3 text-[13px] text-s-muted" aria-live="polite">
        {filteredExamples.length} of {examples.length} examples
      </p>

      {filteredExamples.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title="No examples match"
          body="Try a shorter search, or clear the category and level filters."
          action={<Button onClick={clearFilters}>Clear filters</Button>}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredExamples.map(example => (
            <Link
              key={example.id}
              to={`/example/${example.id}`}
              className="group flex flex-col rounded-xl border border-s-line bg-s-panel p-4 transition-colors hover:border-s-line-strong hover:bg-s-raised/60"
            >
              <div className="mb-3 flex items-start justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-s-accent-soft text-s-accent">
                  <example.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <Badge>{example.difficulty}</Badge>
              </div>
              <h2 className="text-[14px] font-medium text-s-text">{example.title}</h2>
              <p className="mt-1 flex-1 text-[13px] text-s-muted">{example.description}</p>
              <p className="mt-3 text-[12px] text-s-muted">{example.tags.join(' · ')}</p>
            </Link>
          ))}
        </div>
      ) : (
        <ul className="divide-y divide-s-line overflow-hidden rounded-xl border border-s-line bg-s-panel">
          {filteredExamples.map(example => (
            <li key={example.id}>
              <Link to={`/example/${example.id}`} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-s-raised/60">
                <example.icon className="h-4 w-4 shrink-0 text-s-faint" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium text-s-text">{example.title}</span>
                  <span className="block truncate text-[12.5px] text-s-muted">{example.description}</span>
                </span>
                <Badge className="hidden sm:inline-flex">{example.difficulty}</Badge>
                <ArrowRight className="h-4 w-4 shrink-0 text-s-faint" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
