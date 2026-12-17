/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 The journey of a thousand apps begins with a single line 🛤️
 */

import { Shield, Eye, Database, Lock, UserCheck, Globe, Check } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHeader } from '@/studio/ui';
import { buttonClass } from '@/studio/buttonStyles';

interface ContentBlock {
  subtitle?: string;
  items: string[];
}

interface Section {
  icon: typeof Eye;
  title: string;
  content: ContentBlock[];
}

export default function PrivacyPage() {
  useSEO({
    title: 'Privacy Policy',
    description: 'Smart Contract Playground privacy policy. Learn how we protect your data, handle wallet connections, and respect your privacy in our blockchain development platform.',
    path: '/privacy'
  });

  const lastUpdated = 'December 26, 2025';

  const sections: Section[] = [
    {
      icon: Eye,
      title: 'Information We Collect',
      content: [
        {
          subtitle: 'Information You Provide',
          items: [
            'Wallet addresses when you connect to use Web3 features',
            'Code you write in the playground (stored locally in your browser)',
            'Preferences and settings (theme, language) stored in local storage'
          ]
        },
        {
          subtitle: 'Automatically Collected',
          items: [
            'Basic analytics (page views, feature usage) via privacy-respecting analytics',
            'Browser type and version for compatibility',
            'Error logs to improve the platform'
          ]
        }
      ]
    },
    {
      icon: Database,
      title: 'How We Use Your Information',
      content: [
        {
          items: [
            'To provide and maintain the playground functionality',
            'To improve user experience and fix bugs',
            'To communicate updates about the platform (if you opt-in)',
            'To ensure security and prevent abuse'
          ]
        }
      ]
    },
    {
      icon: Lock,
      title: 'Data Security',
      content: [
        {
          items: [
            'All data transmission is encrypted using HTTPS',
            'We do not store your private keys - ever',
            'Wallet connections are handled by your wallet provider (MetaMask, etc.)',
            'Code you write stays in your browser unless you explicitly share it',
            'We use industry-standard security practices'
          ]
        }
      ]
    },
    {
      icon: UserCheck,
      title: 'Your Rights',
      content: [
        {
          items: [
            'Access: Request a copy of any data we have about you',
            'Deletion: Request deletion of your data at any time',
            'Portability: Export your saved code and settings',
            'Opt-out: Disable analytics in your browser settings',
            'Correction: Update any incorrect information'
          ]
        }
      ]
    },
    {
      icon: Globe,
      title: 'Third-Party Services',
      content: [
        {
          subtitle: 'We integrate with:',
          items: [
            'Ethereum and other blockchain networks (for smart contract deployment)',
            'Vercel (hosting)',
            'CDN providers for static assets',
            'Wallet providers (MetaMask, etc.) - governed by their privacy policies'
          ]
        },
        {
          subtitle: 'We do NOT:',
          items: [
            'Sell your data to third parties',
            'Use your data for advertising',
            'Share personal information without consent'
          ]
        }
      ]
    }
  ];

  return (
    <div className="mx-auto max-w-[920px] px-5 pb-20 pt-10 md:px-8">
      <PageHeader title="Privacy policy" description="What the playground stores, where it stays and what it never asks for." />
      <p className="-mt-5 mb-8 text-[12.5px] text-s-muted">Last updated: {lastUpdated}</p>

      <section aria-labelledby="glance" className="mb-4 rounded-xl border border-s-line bg-s-panel p-5">
        <h2 id="glance" className="mb-3 text-[15px] font-semibold text-s-text">Privacy at a glance</h2>
        <ul className="grid gap-2 text-[13.5px] text-s-muted sm:grid-cols-2 md:grid-cols-3">
          {['No account required', 'Code stays in your browser', 'No private keys stored', 'No data selling', 'Minimal analytics', 'Public source code'].map((point) => (
            <li key={point} className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 shrink-0 text-s-ok" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </section>

      <div className="divide-y divide-s-line">
        {sections.map((section) => (
          <section key={section.title} className="py-7">
            <h2 className="mb-3 flex items-center gap-2 text-[17px] font-semibold text-s-text">
              <section.icon className="h-4 w-4 text-s-accent" aria-hidden="true" />
              {section.title}
            </h2>
            <div className="space-y-4">
              {section.content.map((block, i) => (
                <div key={i}>
                  {block.subtitle && <h3 className="mb-1.5 text-[14px] font-medium text-s-text">{block.subtitle}</h3>}
                  <ul className="list-disc space-y-1.5 pl-4 text-[14px] leading-relaxed text-s-muted marker:text-s-faint">
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-s-line bg-s-panel p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-s-text">Questions about privacy?</h2>
          <p className="mt-1 text-[13.5px] text-s-muted">Open an issue on GitHub. The source code is public, so you can check how data is handled.</p>
        </div>
        <a href="https://github.com/nirholas/smart-contract-playground/issues" target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'md', 'shrink-0')}>
          Contact on GitHub
        </a>
      </div>
    </div>
  );
}
