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
import {
  Github,
  Twitter,
  Users,
  BookOpen,
  Code2,
  ExternalLink,
  MessageSquare,
  GitPullRequest,
  Bug,
  Lightbulb,
  Star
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
    <div className="min-h-screen bg-s-bg">
      {/* Hero */}
      <div className="bg-s-panel text-s-text py-20">
        <div className="container mx-auto px-4 text-center">
          <Users className="w-16 h-16 mx-auto mb-6" />
          <h1 className="text-[28px] tracking-tight font-semibold mb-4">
            Join Our Community
          </h1>
          <p className="text-xl text-s-muted mb-8 max-w-2xl mx-auto">
            Connect with developers learning and building the future of Web3.
            The source is public on GitHub and bug reports and ideas are welcome!
          </p>
          
          <div className="flex items-center justify-center space-x-4 flex-wrap gap-4">
            <a
              href="https://github.com/nirholas/smart-contract-playground"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-s-accent text-s-accent-ink px-8 py-4 rounded-xl font-semibold text-lg hover:bg-s-accent/90 transition-all"
            >
              <Github className="w-5 h-5 inline mr-2" />
              View on GitHub
            </a>
            <a
              href="https://x.com/nichxbt"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 border-2 border-s-line rounded-xl font-semibold text-lg hover:bg-s-line transition-all"
            >
              <Twitter className="w-5 h-5 inline mr-2" />
              Follow on X
            </a>
          </div>
        </div>
      </div>

      {/* Channels */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-[20px] tracking-tight font-semibold text-center mb-12">Connect With Us</h2>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {channels.map((channel, index) => (
            <a
              key={index}
              href={channel.link}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-s-panel rounded-xl p-6 transition-all group"
            >
              <div className={"mb-4 grid h-10 w-10 place-items-center rounded-lg bg-s-accent-soft text-s-accent"}>
                {channel.icon}
              </div>
              <h3 className="text-[16px] font-semibold mb-2">{channel.name}</h3>
              <p className="text-s-muted text-sm mb-4">
                {channel.description}
              </p>
              <div className="flex items-center space-x-2 text-s-accent font-medium">
                <span>{channel.action}</span>
                <ExternalLink className="w-4 h-4" />
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Ways to Contribute */}
      <div className="bg-s-raised py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-[20px] tracking-tight font-semibold text-center mb-4">Ways to Contribute</h2>
          <p className="text-s-muted text-center mb-12 max-w-2xl mx-auto">
            Every contribution helps make Web3 education more accessible.
            Here's how you can get involved:
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {contributionWays.map((way, index) => (
              <div
                key={index}
                className="bg-s-panel rounded-xl p-6 transition-all"
              >
                <div className="text-s-accent mb-4">
                  {way.icon}
                </div>
                <h3 className="text-[15px] font-semibold mb-2">{way.title}</h3>
                <p className="text-s-muted text-sm mb-4">
                  {way.description}
                </p>
                <a
                  href={way.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-s-accent font-medium text-sm hover:underline inline-flex items-center space-x-1"
                >
                  <span>{way.linkText}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Creator Section */}
      <div className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="text-6xl mb-6">👨‍💻</div>
            <h2 className="text-[20px] tracking-tight font-semibold mb-4">Created by nich</h2>
            <p className="text-s-muted mb-6">
              This project is maintained by <a href="https://x.com/nichxbt" target="_blank" rel="noopener noreferrer" className="text-s-accent hover:underline">@nichxbt</a> with
              feedback from the community.
            </p>
            <div className="flex items-center justify-center space-x-4">
              <a
                href="https://github.com/nirholas"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-s-sunken text-s-text rounded-full hover:bg-s-raised transition-all"
                aria-label="GitHub"
              >
                <Github className="w-6 h-6" />
              </a>
              <a
                href="https://x.com/nichxbt"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-s-accent text-s-accent-ink p-3 rounded-full hover:bg-s-accent/90 transition-all"
                aria-label="Twitter"
              >
                <Twitter className="w-6 h-6" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Contributing Guide CTA */}
      <div className="py-16 bg-s-raised">
        <div className="container mx-auto px-4">
          <div className="bg-s-panel border-s-line border max-w-2xl mx-auto text-center p-12 rounded-xl text-s-text">
            <GitPullRequest className="w-12 h-12 mx-auto mb-4" />
            <h2 className="text-[20px] tracking-tight font-semibold mb-4">Ready to Contribute?</h2>
            <p className="text-s-muted mb-6">
              Check out our contribution guide to get started
            </p>
            <Link
              to="/contribute"
              className="bg-s-accent text-s-accent-ink inline-flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold hover:bg-s-accent/90 transition-all"
            >
              <span>Read Contribution Guide</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Star CTA */}
      <div className="py-16">
        <div className="container mx-auto px-4 text-center">
          <Star className="w-12 h-12 mx-auto mb-4 text-s-warn" />
          <h2 className="text-[20px] tracking-tight font-semibold mb-4">Support the Project</h2>
          <p className="text-s-muted mb-6 max-w-md mx-auto">
            If you find this project helpful, consider giving it a star on GitHub!
          </p>
          <a
            href="https://github.com/nirholas/smart-contract-playground"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-s-sunken text-s-text rounded-lg font-semibold hover:bg-s-raised transition-all"
          >
            <Star className="w-5 h-5" />
            <span>Star on GitHub</span>
          </a>
        </div>
      </div>
    </div>
  );
}
