/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Creating connections through code 🔗
 */

import { 
  GitBranch, 
  Code2, 
  BookOpen, 
  Bug, 
  Lightbulb, 
  Heart, 
  CheckCircle, 
  ArrowRight,
  Github,
  MessageSquare,
  Zap,
  Users,
  Star,
  GitPullRequest
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';

export default function ContributePage() {
  useSEO({
    title: 'Contribute',
    description: 'Help improve Smart Contract Playground. Report bugs, suggest features, or propose tutorials and translations. Every report helps.',
    path: '/contribute'
  });

  const contributionTypes = [
    {
      icon: Code2,
      title: 'Code Contributions',
      description: 'Help improve the platform by fixing bugs, adding features, or optimizing performance.',
      color: 'blue',
      examples: [
        'Fix TypeScript errors or warnings',
        'Add new example components',
        'Improve the Solidity compiler integration',
        'Enhance the Monaco editor experience'
      ]
    },
    {
      icon: BookOpen,
      title: 'Documentation',
      description: 'Help make Smart Contract Playground more accessible by improving docs, tutorials, and guides.',
      color: 'green',
      examples: [
        'Write new tutorials for beginners',
        'Improve existing documentation',
        'Add code comments and JSDoc',
        'Create video walkthroughs'
      ]
    },
    {
      icon: Bug,
      title: 'Bug Reports',
      description: 'Found something broken? Help us fix it by reporting detailed bug reports.',
      color: 'red',
      examples: [
        'Describe the expected vs actual behavior',
        'Include browser and OS information',
        'Provide steps to reproduce',
        'Share screenshots or recordings'
      ]
    },
    {
      icon: Lightbulb,
      title: 'Feature Ideas',
      description: 'Have ideas for new features? We\'d love to hear your suggestions!',
      color: 'yellow',
      examples: [
        'New smart contract templates',
        'Additional blockchain network support',
        'UI/UX improvements',
        'Learning path suggestions'
      ]
    }
  ];

  const getStartedSteps = [
    {
      step: 1,
      title: 'Fork the Repository',
      description: 'Create your own fork of the nirholas/smart-contract-playground repository on GitHub.',
      code: 'gh repo fork nirholas/smart-contract-playground --clone'
    },
    {
      step: 2,
      title: 'Install Dependencies',
      description: 'Navigate to the project and install all required dependencies.',
      code: 'cd play && npm install'
    },
    {
      step: 3,
      title: 'Start Development Server',
      description: 'Run the development server to see your changes live.',
      code: 'npm run dev'
    },
    {
      step: 4,
      title: 'Make Your Changes',
      description: 'Create a new branch and implement your feature or fix.',
      code: 'git checkout -b feature/my-awesome-feature'
    },
    {
      step: 5,
      title: 'Submit a Pull Request',
      description: 'Push your changes and open a PR for review.',
      code: 'git push origin feature/my-awesome-feature'
    }
  ];

  const guidelines = [
    'Follow the existing code style and patterns',
    'Write clear, descriptive commit messages',
    'Add tests for new features when applicable',
    'Update documentation for any changed functionality',
    'Keep PRs focused on a single change',
    'Be respectful and constructive in discussions'
  ];

  return (
    <div className="min-h-screen bg-s-bg">
      {/* Hero */}
      <div className="bg-s-panel text-s-text">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-s-raised rounded-xl">
              <Heart className="w-8 h-8" />
            </div>
            <h1 className="text-[28px] tracking-tight font-semibold">Contribute to Smart Contract Playground</h1>
          </div>
          <p className="text-xl text-s-muted max-w-2xl mb-8">
            Smart Contract Playground is developed in public on GitHub. 
            Every contribution, big or small, helps make blockchain development more accessible.
          </p>
          
          <div className="flex flex-wrap gap-4">
            <a
              href="https://github.com/nirholas/smart-contract-playground"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-s-accent text-s-accent-ink inline-flex items-center gap-2 px-6 py-3 font-semibold rounded-lg hover:bg-s-accent/90 transition-colors"
            >
              <Github className="w-5 h-5" />
              View on GitHub
            </a>
            <a
              href="https://github.com/nirholas/smart-contract-playground/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-s-raised text-s-text font-semibold rounded-lg hover:bg-s-line transition-colors"
            >
              <Bug className="w-5 h-5" />
              View Issues
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
            <div className="bg-s-raised rounded-xl p-4 text-center">
              <Star className="w-6 h-6 mx-auto mb-2 text-s-warn" />
              <div className="text-2xl font-semibold">Public Source</div>
              <div className="text-sm text-s-muted">All rights reserved</div>
            </div>
            <div className="bg-s-raised rounded-xl p-4 text-center">
              <Users className="w-6 h-6 mx-auto mb-2 text-s-accent" />
              <div className="text-2xl font-semibold">Community</div>
              <div className="text-sm text-s-muted">Driven</div>
            </div>
            <div className="bg-s-raised rounded-xl p-4 text-center">
              <GitPullRequest className="w-6 h-6 mx-auto mb-2 text-s-ok" />
              <div className="text-2xl font-semibold">PRs Welcome</div>
              <div className="text-sm text-s-muted">All skill levels</div>
            </div>
            <div className="bg-s-raised rounded-xl p-4 text-center">
              <MessageSquare className="w-6 h-6 mx-auto mb-2 text-s-accent" />
              <div className="text-2xl font-semibold">Friendly</div>
              <div className="text-sm text-s-muted">Community</div>
            </div>
          </div>
        </div>
      </div>

      {/* Ways to Contribute */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-[20px] tracking-tight font-semibold text-center mb-4">Ways to Contribute</h2>
        <p className="text-center text-s-muted mb-12 max-w-2xl mx-auto">
          There are many ways to contribute, and you don't need to be an expert to help!
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          {contributionTypes.map((type, index) => (
            <div 
              key={index}
              className="bg-s-panel rounded-xl border border-s-line p-6 transition-shadow"
            >
              <div className={`inline-flex p-3 rounded-xl mb-4 ${
                type.color === 'blue' ? 'bg-s-accent-soft' :
                type.color === 'green' ? 'bg-s-ok/10' :
                type.color === 'red' ? 'bg-s-err/10' :
                'bg-s-warn/10'
              }`}>
                <type.icon className={`w-6 h-6 ${
                  type.color === 'blue' ? 'text-s-accent' :
                  type.color === 'green' ? 'text-s-ok' :
                  type.color === 'red' ? 'text-s-err' :
                  'text-s-warn'
                }`} />
              </div>
              
              <h3 className="text-[16px] font-semibold mb-2">{type.title}</h3>
              <p className="text-s-muted mb-4">{type.description}</p>
              
              <div className="space-y-2">
                {type.examples.map((example, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-s-muted">
                    <CheckCircle className="w-4 h-4 text-s-ok" />
                    <span>{example}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Getting Started */}
      <div className="bg-s-raised py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-[20px] tracking-tight font-semibold text-center mb-4">Getting Started</h2>
          <p className="text-center text-s-muted mb-12">
            Follow these steps to set up your development environment
          </p>

          <div className="space-y-6">
            {getStartedSteps.map((step) => (
              <div 
                key={step.step}
                className="bg-s-panel rounded-xl border border-s-line p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="bg-s-accent-soft text-s-accent flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-semibold">
                    {step.step}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-[15px] font-semibold mb-1">{step.title}</h3>
                    <p className="text-s-muted mb-3">{step.description}</p>
                    <pre className="bg-s-sunken text-s-ok p-3 rounded-lg text-sm overflow-x-auto">
                      <code>{step.code}</code>
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Guidelines */}
      <div className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-[20px] tracking-tight font-semibold text-center mb-4">Contribution Guidelines</h2>
        <p className="text-center text-s-muted mb-12">
          Please follow these guidelines to ensure smooth collaboration
        </p>

        <div className="bg-s-panel rounded-xl border border-s-line p-8">
          <div className="grid md:grid-cols-2 gap-4">
            {guidelines.map((guideline, index) => (
              <div key={index} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-s-ok flex-shrink-0 mt-0.5" />
                <span className="text-s-muted">{guideline}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-s-panel text-s-text py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Zap className="w-12 h-12 mx-auto mb-4" />
          <h2 className="text-[20px] tracking-tight font-semibold mb-4">Ready to Contribute?</h2>
          <p className="text-xl text-s-muted mb-8 max-w-2xl mx-auto">
            Your contributions help make blockchain development accessible to everyone. 
            Let's build something amazing together!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="https://github.com/nirholas/smart-contract-playground/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-s-accent text-s-accent-ink inline-flex items-center gap-2 px-6 py-3 font-semibold rounded-lg hover:bg-s-accent/90 transition-colors"
            >
              <GitBranch className="w-5 h-5" />
              Good First Issues
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/community"
              className="inline-flex items-center gap-2 px-6 py-3 bg-s-raised text-s-text font-semibold rounded-lg hover:bg-s-line transition-colors"
            >
              <Users className="w-5 h-5" />
              Join the Community
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
