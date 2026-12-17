/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Your potential is limitless 🌌
 */

/**
 * CommunityPage.tsx - Community page with real links
 */
import { Link } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';
import { PageHeader, SectionLabel } from '@/studio/ui';
import { buttonClass } from '@/studio/buttonStyles';
import {
  Github,
  Twitter,
  BookOpen,
  Code2,
  ExternalLink,
  MessageSquare,
  Bug,
  Lightbulb
} from 'lucide-react';

interface CommunityChannel {
  name: string;
  description: string;
  icon: React.JSX.Element;
  link: string;
  action: string;
}

const channels: CommunityChannel[] = [
  {
    name: 'GitHub Repository',
    description: 'View source code, report issues, and contribute to the project',
    icon: <Github className="w-8 h-8" />,
    link: 'https://github.com/nirholas/smart-contract-playground',
    action: 'View Repository'
  },
  {
    name: 'GitHub Discussions',
    description: 'Ask questions, share ideas, and connect with other developers',
    icon: <MessageSquare className="w-8 h-8" />,
    link: 'https://github.com/nirholas/smart-contract-playground/discussions',
    action: 'Join Discussion'
  },
  {
    name: 'Twitter / X',
    description: 'Follow for updates, tips, and announcements',
    icon: <Twitter className="w-8 h-8" />,
    link: 'https://x.com/nichxbt',
    action: 'Follow @nichxbt'
  }
];

interface ContributionWay {
  icon: React.JSX.Element;
  title: string;
  description: string;
  link: string;
  linkText: string;
}

const contributionWays: ContributionWay[] = [
  {
    icon: <Code2 className="w-8 h-8" />,
    title: 'Contribute Code',
    description: 'Fix bugs, add features, or improve existing functionality',
    link: 'https://github.com/nirholas/smart-contract-playground/pulls',
    linkText: 'Open a Pull Request'
  },
  {
    icon: <Bug className="w-8 h-8" />,
    title: 'Report Issues',
    description: 'Found a bug? Let us know so we can fix it',
    link: 'https://github.com/nirholas/smart-contract-playground/issues/new',
    linkText: 'Report an Issue'
  },
  {
    icon: <BookOpen className="w-8 h-8" />,
    title: 'Improve Docs',
    description: 'Help us improve documentation and tutorials',
    link: 'https://github.com/nirholas/smart-contract-playground',
    linkText: 'Edit Documentation'
  },
  {
    icon: <Lightbulb className="w-8 h-8" />,
    title: 'Suggest Features',
    description: "Have an idea? We'd love to hear it",
    link: 'https://github.com/nirholas/smart-contract-playground/discussions/categories/ideas',
    linkText: 'Share Your Idea'
  }
];

export default function CommunityPage() {
  useSEO({
    title: 'Community',
    description: 'Join the Smart Contract Playground community. Share projects, get help from fellow developers, and shape the future of blockchain education.',
    path: '/community'
  });

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-20 pt-10 md:px-8">
      <PageHeader
        title="Community"
        description={
          <>
            The source is public on GitHub, and bug reports and ideas are welcome. Maintained by{' '}
            <a href="https://x.com/nichxbt" target="_blank" rel="noopener noreferrer" className="text-s-text underline underline-offset-2 hover:text-s-accent">
              nich (@nichxbt)
            </a>
            .
          </>
        }
        actions={
          <a href="https://github.com/nirholas/smart-contract-playground" target="_blank" rel="noopener noreferrer" className={buttonClass('primary')}>
            <Github className="h-4 w-4" />
            View on GitHub
          </a>
        }
      />

      <SectionLabel>Where to find us</SectionLabel>
      <div className="mb-10 grid grid-cols-1 gap-3 md:grid-cols-3">
        {channels.map((channel) => (
          <a
            key={channel.name}
            href={channel.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col rounded-xl border border-s-line bg-s-panel p-4 transition-colors hover:border-s-line-strong hover:bg-s-raised/60"
          >
            <span className="mb-3 grid h-9 w-9 place-items-center rounded-lg bg-s-accent-soft text-s-accent [&>svg]:h-4 [&>svg]:w-4" aria-hidden="true">
              {channel.icon}
            </span>
            <span className="text-[14px] font-medium text-s-text">{channel.name}</span>
            <span className="mt-1 flex-1 text-[13px] text-s-muted">{channel.description}</span>
            <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-s-accent">
              {channel.action}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>

      <SectionLabel right={<Link to="/contribute" className="text-[13px] font-medium text-s-text hover:text-s-accent">Contribution guide</Link>}>
        Ways to contribute
      </SectionLabel>
      <ul className="divide-y divide-s-line overflow-hidden rounded-xl border border-s-line bg-s-panel">
        {contributionWays.map((way) => (
          <li key={way.title}>
            <a href={way.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-s-raised/60">
              <span className="text-s-faint [&>svg]:h-4 [&>svg]:w-4" aria-hidden="true">{way.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-medium text-s-text">{way.title}</span>
                <span className="block text-[12.5px] text-s-muted">{way.description}</span>
              </span>
              <span className="hidden text-[13px] text-s-muted sm:inline">{way.linkText}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-s-faint" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
