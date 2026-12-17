/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Excellence is a habit, not an act 🌟
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';
import { Badge, Button, ButtonLink, EmptyState, PageHeader, TextInput } from '@/studio/ui';
import { buttonClass } from '@/studio/buttonStyles';
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Search,
  MessageSquare,
  Book,
  Code2,
  Shield,
  Zap,
  Wallet,
  ExternalLink,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  helpful?: number;
}

const faqCategories = [
  { id: 'general', name: 'General', icon: <HelpCircle className="w-5 h-5" /> },
  { id: 'solidity', name: 'Solidity & Smart Contracts', icon: <Code2 className="w-5 h-5" /> },
  { id: 'security', name: 'Security', icon: <Shield className="w-5 h-5" /> },
  { id: 'gas', name: 'Gas & Optimization', icon: <Zap className="w-5 h-5" /> },
  { id: 'wallet', name: 'Wallets & Deployment', icon: <Wallet className="w-5 h-5" /> }
];

const faqs: FAQItem[] = [
  // General
  {
    id: 'what-is-platform',
    question: 'What is Smart Contract Playground?',
    answer: 'Smart Contract Playground is a free, browser-based platform for learning blockchain development. It provides an interactive code playground, a library of contract templates, and step-by-step tutorials to help developers learn and build.',
    category: 'general',
    helpful: 156
  },
  {
    id: 'is-it-free',
    question: 'Is Smart Contract Playground free to use?',
    answer: 'Yes — the core features (playground, templates, and tutorials) are free to use, with no account or API key. The source code is public on GitHub under an all rights reserved license. Some advanced or experimental features may be gated or listed as coming soon.',
    category: 'general',
    helpful: 243
  },
  {
    id: 'need-wallet',
    question: 'Do I need a crypto wallet to use the platform?',
    answer: 'A wallet is not required to read tutorials or edit code. To deploy or interact with contracts on testnets/mainnet you must connect a wallet. Currently MetaMask is supported for browser deployments; WalletConnect support is planned.',
    category: 'general',
    helpful: 189
  },
  {
    id: 'programming-experience',
    question: 'Do I need programming experience?',
    answer: 'Basic programming knowledge helps, but the tutorials start from fundamentals and progress to advanced topics. Hands-on examples are provided so you can learn by doing.',
    category: 'general',
    helpful: 201
  },
  
  // Solidity
  {
    id: 'what-is-solidity',
    question: 'What is Solidity?',
    answer: 'Solidity is the most popular programming language for writing smart contracts on Ethereum and EVM-compatible blockchains. It\'s a statically-typed, contract-oriented language inspired by JavaScript, Python, and C++.',
    category: 'solidity',
    helpful: 312
  },
  {
    id: 'solidity-version',
    question: 'Which Solidity version should I use?',
    answer: 'We recommend using Solidity 0.8.x or later. Version 0.8.0+ includes built-in overflow checking, which prevents many common vulnerabilities. Our platform defaults to 0.8.20 but supports older versions if needed.',
    category: 'solidity',
    helpful: 178
  },
  {
    id: 'openzeppelin',
    question: 'What is OpenZeppelin and why should I use it?',
    answer: 'OpenZeppelin provides secure, audited smart contract libraries for common patterns like ERC-20 tokens, NFTs, access control, and more. Using these battle-tested contracts reduces security risks and saves development time.',
    category: 'solidity',
    helpful: 234
  },
  
  // Security
  {
    id: 'reentrancy',
    question: 'What is a reentrancy attack?',
    answer: 'A reentrancy attack occurs when a malicious contract exploits the order of operations in your code, calling back into your contract before the first execution is complete. This can drain funds. Use the Checks-Effects-Interactions pattern or ReentrancyGuard to prevent it.',
    category: 'security',
    helpful: 289
  },
  {
    id: 'audit',
    question: 'Do I need a security audit?',
    answer: 'For production contracts handling real value, a professional audit is highly recommended. Our Exploit Lab can help you identify common vulnerabilities during development, but it\'s not a replacement for a thorough audit by security professionals.',
    category: 'security',
    helpful: 156
  },
  {
    id: 'common-vulnerabilities',
    question: 'What are the most common smart contract vulnerabilities?',
    answer: 'Common vulnerabilities include: 1) Reentrancy, 2) Access control mistakes, 3) Incorrect assumptions about token behavior, 4) Oracle manipulation, and 5) Unchecked external calls. Use established patterns (OpenZeppelin), audits, and thorough tests to reduce risk.',
    category: 'security',
    helpful: 345
  },
  
  // Gas
  {
    id: 'what-is-gas',
    question: 'What is gas and why does it matter?',
    answer: 'Gas is the unit of computational work on EVM chains. Each transaction consumes gas and is paid in the chain\'s native token. Optimizing gas can significantly reduce costs for users. Tutorials include practical tips for gas optimisation.',
    category: 'gas',
    helpful: 267
  },
  {
    id: 'reduce-gas',
    question: 'How can I reduce gas costs?',
    answer: 'Key optimization strategies: 1) Use smaller data types when possible (uint8 vs uint256), 2) Pack storage variables, 3) Avoid loops over dynamic arrays, 4) Use events instead of storage for historical data, 5) Batch operations, 6) Use external vs public for functions called externally.',
    category: 'gas',
    helpful: 398
  },
  
  // Wallet
  {
    id: 'connect-wallet',
    question: 'How do I connect my wallet?',
    answer: 'Click the "Connect Wallet" button in the top right corner. Currently MetaMask is supported for in-browser deployments; other wallet integrations may be added in future releases. Ensure your wallet is set to the intended network before deploying.',
    category: 'wallet',
    helpful: 145
  },
  {
    id: 'testnet-tokens',
    question: 'How do I get testnet tokens?',
    answer: 'Use public faucets for the target testnet (e.g., Sepolia Faucet, Mumbai Faucet). The docs include links and guidance for requesting testnet funds; some environments may offer built-in faucet helpers if a backend is configured.',
    category: 'wallet',
    helpful: 223
  },
  {
    id: 'deploy-mainnet',
    question: 'How do I deploy to mainnet?',
    answer: 'First, thoroughly test on testnets and consider a security audit. Then connect your wallet to mainnet, ensure you have enough ETH for gas, and use the Deploy button. We recommend starting with lower-value use cases.',
    category: 'wallet',
    helpful: 178
  },
  
  // Future / Roadmap
  {
    id: 'ai-roadmap',
    question: 'Does the platform include AI features?',
    answer: 'Some AI-assisted features are planned, but are not required to use the core playground. Any AI capabilities will be clearly marked in the UI as experimental or coming soon. Always validate suggestions and perform tests/audits before deploying production code.',
    category: 'general',
    helpful: 42
  }
];

export default function FAQPage() {
  useSEO({
    title: 'FAQ - Frequently Asked Questions',
    description: 'Get answers to common questions about Solidity development, smart contract security, gas optimization, wallet integration, and blockchain deployment.',
    path: '/faq'
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, 'up' | 'down' | null>>({});

  const toggleItem = (id: string) => {
    setExpandedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = !searchQuery || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const voteHelpful = (id: string, vote: 'up' | 'down') => {
    setHelpfulVotes(prev => ({
      ...prev,
      [id]: prev[id] === vote ? null : vote
    }));
  };

  return (
    <div className="mx-auto max-w-[920px] px-5 pb-20 pt-10 md:px-8">
      <PageHeader title="FAQ" description="Common questions about the playground, Solidity, gas and wallets." />

      <div className="mb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-s-faint" aria-hidden="true" />
          <TextInput
            type="search"
            aria-label="Search questions"
            placeholder="Search questions"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-1.5" role="group" aria-label="Topic">
        {[{ id: null, name: 'All', icon: null }, ...faqCategories].map(category => (
          <button
            key={category.id ?? 'all'}
            type="button"
            aria-pressed={selectedCategory === category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium transition-colors [&>svg]:h-3.5 [&>svg]:w-3.5 ${
              selectedCategory === category.id
                ? 'border-s-accent/30 bg-s-accent-soft text-s-accent'
                : 'border-s-line bg-s-panel text-s-muted hover:bg-s-raised hover:text-s-text'
            }`}
          >
            {category.icon}
            {category.name}
          </button>
        ))}
      </div>

      {filteredFaqs.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="h-5 w-5" />}
          title="No questions match"
          body="Try another word or a different topic."
          action={
            <Button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory(null);
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-s-line overflow-hidden rounded-xl border border-s-line bg-s-panel">
          {filteredFaqs.map(faq => {
            const open = expandedItems.includes(faq.id);
            return (
              <li key={faq.id}>
                <button
                  type="button"
                  onClick={() => toggleItem(faq.id)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-s-raised/60"
                >
                  <span className="text-[14px] font-medium text-s-text">{faq.question}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-s-faint transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {open && (
                  <div className="px-4 pb-4">
                    <p className="max-w-[70ch] text-[14px] leading-relaxed text-s-muted">{faq.answer}</p>
                    <div className="mt-3 flex items-center gap-1">
                      <span className="mr-1 text-[12.5px] text-s-muted">Was this helpful?</span>
                      <button
                        type="button"
                        onClick={() => voteHelpful(faq.id, 'up')}
                        aria-label="Helpful"
                        aria-pressed={helpfulVotes[faq.id] === 'up'}
                        className={`grid h-8 w-8 place-items-center rounded-md transition-colors ${helpfulVotes[faq.id] === 'up' ? 'bg-s-ok/10 text-s-ok' : 'text-s-muted hover:bg-s-raised hover:text-s-text'}`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => voteHelpful(faq.id, 'down')}
                        aria-label="Not helpful"
                        aria-pressed={helpfulVotes[faq.id] === 'down'}
                        className={`grid h-8 w-8 place-items-center rounded-md transition-colors ${helpfulVotes[faq.id] === 'down' ? 'bg-s-err/10 text-s-err' : 'text-s-muted hover:bg-s-raised hover:text-s-text'}`}
                      >
                        <ThumbsDown className="h-3.5 w-3.5" />
                      </button>
                      <span className="ml-auto"><Badge>{faqCategories.find(c => c.id === faq.category)?.name}</Badge></span>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-10 flex flex-col gap-4 rounded-xl border border-s-line bg-s-panel p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-s-text">Still have a question?</h2>
          <p className="mt-1 text-[13.5px] text-s-muted">Ask in GitHub Discussions, or look through the docs.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <ButtonLink to="/docs">Read the docs</ButtonLink>
          <a href="https://github.com/nirholas/smart-contract-playground/discussions" target="_blank" rel="noopener noreferrer" className={buttonClass('primary')}>
            Ask on GitHub
          </a>
        </div>
      </div>
    </div>
  );
}
