/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 The journey of a thousand apps begins with a single line 🛤️
 */

import { Shield, Eye, Database, Lock, UserCheck, Globe, Mail, Calendar } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';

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
    <div className="min-h-screen bg-s-bg">
      {/* Header */}
      <div className="bg-s-panel text-s-text">
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-s-raised rounded-xl">
              <Shield className="w-8 h-8" />
            </div>
            <h1 className="text-[28px] tracking-tight font-semibold">Privacy Policy</h1>
          </div>
          <p className="text-xl text-s-muted max-w-2xl">
            Your privacy matters. We're committed to transparency about how we handle your data.
          </p>
          <div className="flex items-center gap-2 mt-4 text-s-muted">
            <Calendar className="w-4 h-4" />
            <span>Last updated: {lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Quick Summary */}
        <div className="bg-s-panel mb-12 p-6 border border-s-ok/30 rounded-xl">
          <h2 className="text-[17px] font-semibold mb-4 text-s-text">
            🔒 Privacy at a Glance
          </h2>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-s-ok">✓</span>
              <span className="text-s-muted">No account required</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-s-ok">✓</span>
              <span className="text-s-muted">Code stays in your browser</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-s-ok">✓</span>
              <span className="text-s-muted">No private keys stored</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-s-ok">✓</span>
              <span className="text-s-muted">No data selling</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-s-ok">✓</span>
              <span className="text-s-muted">Minimal analytics</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-s-ok">✓</span>
              <span className="text-s-muted">Public source code</span>
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-8">
          {sections.map((section, index) => (
            <div 
              key={index}
              className="bg-s-panel rounded-xl border border-s-line overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-s-accent-soft rounded-lg">
                    <section.icon className="w-5 h-5 text-s-accent" />
                  </div>
                  <h2 className="text-[17px] font-semibold">{section.title}</h2>
                </div>
                
                <div className="space-y-4">
                  {section.content.map((block, blockIndex) => (
                    <div key={blockIndex}>
                      {block.subtitle && (
                        <h3 className="font-semibold text-s-muted mb-2">
                          {block.subtitle}
                        </h3>
                      )}
                      <ul className="space-y-2">
                        {block.items.map((item, itemIndex) => (
                          <li 
                            key={itemIndex}
                            className="flex items-start gap-2 text-s-muted"
                          >
                            <span className="text-s-accent mt-1">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="mt-12 p-6 bg-s-raised rounded-xl">
          <div className="flex items-start gap-4">
            <Mail className="w-6 h-6 text-s-accent mt-1" />
            <div>
              <h3 className="font-semibold text-[15px] mb-2">Questions About Privacy?</h3>
              <p className="text-s-muted mb-4">
                If you have any questions about this Privacy Policy or how we handle your data, 
                please reach out.
              </p>
              <a 
                href="https://github.com/nirholas/smart-contract-playground/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-s-accent text-s-accent-ink inline-flex items-center gap-2 px-4 py-2 hover:bg-s-accent/90 rounded-lg transition-colors"
              >
                Contact Us on GitHub
              </a>
            </div>
          </div>
        </div>

        {/* Open Source Note */}
        <div className="mt-8 text-center text-sm text-s-muted">
          <p>
            The source code of Smart Contract Playground is public. You can review it at{' '}
            <a 
              href="https://github.com/nirholas/smart-contract-playground"
              className="text-s-accent hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              github.com/nirholas/smart-contract-playground
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
