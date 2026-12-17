/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Every semicolon has a purpose 😊
 */

import { Link } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';
import {
  Brain,
  History,
  Shield,
  Users,
  Zap,
  Sparkles,
  Rocket,
  Target,
  Code2,
  Heart,
  Globe,
  ArrowRight
} from 'lucide-react';

export default function InnovationShowcase() {
  useSEO({
    title: 'Innovation Lab',
    description: 'Experimental concept demos: AI Code Whisperer, Contract Time Machine, Exploit Lab, Gas Pattern Scanner, and Cross-Chain DreamWeaver.',
    path: '/innovation'
  });

  const features = [
    {
      icon: <Brain className="w-12 h-12" />,
      title: 'AI Code Whisperer',
      description: 'Rule-based checks that run as you type and flag a few well-known vulnerability and gas patterns. No AI model is called and the voice control is simulated.',
      stats: ['Rule-based', 'Simulated voice', 'Not an audit'],
      demo: 'Pattern checks that re-run on every edit',
      link: '/innovation/ai-whisperer'
    },
    {
      icon: <History className="w-12 h-12" />,
      title: 'Contract Time Machine',
      description: 'Save snapshots of your code, restore or fork them, and run a scripted what-if simulation. Snapshots stay in your browser and the simulated outcomes are random.',
      stats: ['Snapshots', 'Forks', 'Simulated outcomes'],
      demo: 'Restore any snapshot you saved',
      link: '/innovation/time-machine'
    },
    {
      icon: <Shield className="w-12 h-12" />,
      title: 'Ethical Exploit Lab',
      description: 'Step through six simulated attack scenarios such as reentrancy, overflow and flash loans. A keyword scan picks the scenarios, and outcomes are scripted and random. Nothing runs against a real contract.',
      stats: ['6 scenarios', 'Simulation', 'Educational'],
      demo: 'Walk through how each attack works',
      link: '/innovation/exploit-lab'
    },
    {
      icon: <Users className="w-12 h-12" />,
      title: 'Collaborative Arena',
      description: 'Work through three challenges with scripted AI teammates. The teammates post canned suggestions and test results are random, so it is a UI demo of the idea.',
      stats: ['3 challenges', 'Scripted teammates', 'In-app points'],
      demo: 'See how a collaborative session could look',
      link: '/innovation/arena'
    },
    {
      icon: <Zap className="w-12 h-12" />,
      title: 'Gas Pattern Scanner',
      description: 'Counts gas-heavy patterns in your Solidity (storage mappings, loops, external calls) with pattern matching and lists the usual fixes. It does not measure or predict gas.',
      stats: ['Heuristic', 'Pattern matching', 'No gas numbers'],
      demo: 'Spot the usual gas hotspots in your code',
      link: '/innovation/gas-oracle'
    },
    {
      icon: <Globe className="w-12 h-12" />,
      title: 'Cross-Chain Dream Weaver',
      description: 'A simulated multi-chain rollout across 8 networks with illustrative cost estimates. Nothing is sent on chain; real deploys happen in the Solidity IDE.',
      stats: ['8 networks modelled', 'Simulation', 'No wallet needed'],
      demo: 'Walk through a multi-chain rollout without a wallet',
      link: '/innovation/cross-chain'
    }
  ];

  return (
    <div className="bg-s-bg min-h-screen text-s-text relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-s-accent-soft rounded-full blur-3xl -top-48 -left-48 animate-pulse" />
        <div className="absolute w-96 h-96 bg-s-accent-soft rounded-full blur-3xl top-1/2 -right-48 animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute w-96 h-96 bg-s-accent-soft rounded-full blur-3xl -bottom-48 left-1/2 animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-20">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-s-warn/10 rounded-full mb-6 border border-s-warn/30">
            <Sparkles className="w-5 h-5 text-s-warn" />
            <span className="text-sm font-semibold text-s-warn">🧪 Concept Demos • Experimental Features</span>
            <Sparkles className="w-5 h-5 text-s-warn" />
          </div>
          
          <h1 className="text-s-text text-[28px] tracking-tight font-semibold mb-6">
            Experiments for<br />Learning Web3
          </h1>
          
          <p className="text-2xl text-s-muted mb-4 max-w-3xl mx-auto">
            Six small demos for learning smart contracts: rule-based code checks, code snapshots,
            simulated attacks, scripted AI teammates, a gas pattern scanner and a multi-chain rollout walkthrough.
          </p>
          
          <p className="text-sm text-s-warn mb-8 max-w-2xl mx-auto bg-s-warn/10 px-4 py-2 rounded-lg border border-s-warn/30">
            ⚠️ These features are concept demonstrations showcasing future capabilities.
            Some functionality is simulated for illustration purposes.
          </p>

          <div className="flex items-center justify-center space-x-4 mb-12">
            <Link
              to="/sandbox"
              className="bg-s-panel border-s-line border group px-8 py-4 rounded-xl font-semibold text-lg transition-all flex items-center space-x-2"
            >
              <Rocket className="w-6 h-6 group-hover:animate-bounce" />
              <span>Launch Innovation Mode</span>
            </Link>
            <Link
              to="/examples"
              className="px-8 py-4 bg-s-raised rounded-xl font-semibold text-lg hover:bg-s-line transition-all border-2 border-s-line hover:border-s-line-strong"
            >
              View Examples
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-8 max-w-md mx-auto">
            {[
              { icon: <Target />, label: 'Demo Features', value: '6' },
              { icon: <Shield />, label: 'Attack Types', value: '6' }
            ].map((stat, i) => (
              <div key={i} className="bg-s-raised rounded-xl p-6 border border-s-line">
                <div className="text-s-text text-4xl font-semibold mb-2">
                  {stat.value}
                </div>
                <div className="flex items-center justify-center space-x-2 text-sm text-s-muted">
                  {stat.icon}
                  <span>{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Features Grid */}
        <div className="space-y-8 mb-20">
          <div className="text-center mb-12">
            <h2 className="text-[20px] tracking-tight font-semibold mb-4">Innovation Lab</h2>
            <p className="text-xl text-s-muted">
              Small experiments that show an idea. Each card says what its code really does.
            </p>
            <span className="inline-block mt-3 px-3 py-1 bg-s-warn/10 text-s-warn text-sm rounded-full border border-s-warn/30">
              🔬 Experimental • Concept Demos
            </span>
          </div>

          {features.map((feature, index) => (
            <div
              key={index}
              className={`bg-s-raised rounded-xl p-8 border border-s-line hover:border-s-line-strong transition-all ${
                index % 2 === 0 ? 'ml-0 mr-12' : 'ml-12 mr-0'
              }`}
            >
              <div className="flex items-start space-x-6">
                <div className={`bg-s-accent-soft text-s-accent p-6 rounded-xl`}>
                  {feature.icon}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-[16px] font-semibold">{feature.title}</h3>
                    <span className="px-2 py-0.5 text-xs font-medium bg-s-warn/10 text-s-warn rounded border border-s-warn/30">
                      Concept Demo
                    </span>
                  </div>
                  <p className="text-lg text-s-muted mb-4">{feature.description}</p>
                  
                  <div className="flex items-center space-x-4 mb-4">
                    {feature.stats.map((stat, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-s-raised rounded-full text-sm font-medium"
                      >
                        {stat}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-s-warn font-medium">
                      <Sparkles className="w-5 h-5" />
                      <span>{feature.demo}</span>
                    </div>
                    
                    <Link
                      to={feature.link}
                      className={`bg-s-accent-soft text-s-accent inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm hover:opacity-90 transition-all`}
                    >
                      Try It
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* How It Works */}
        <div className="bg-s-raised rounded-xl p-12 border border-s-line mb-20">
          <h2 className="text-[20px] tracking-tight font-semibold text-center mb-12">How It Works</h2>
          
          <div className="grid grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Write Code',
                description: 'Start coding in the interactive sandbox with syntax highlighting and autocomplete',
                icon: <Code2 className="w-8 h-8" />
              },
              {
                step: '2',
                title: 'Checks Run',
                description: 'Rule-based checks flag known vulnerability and gas patterns as you edit',
                icon: <Brain className="w-8 h-8" />
              },
              {
                step: '3',
                title: 'Explore & Learn',
                description: 'Try the simulated attacks, scripted teammates and code snapshots',
                icon: <Rocket className="w-8 h-8" />
              }
            ].map((step, i) => (
              <div key={i} className="text-center">
                <div className={`bg-s-accent-soft text-s-accent w-20 h-20 mx-auto mb-4 rounded-full ${
                  i === 0 ? '' :
                  i === 1 ? '' :
                  ''
                } flex items-center justify-center shadow-2xl`}>
                  {step.icon}
                </div>
                <div className="text-6xl font-semibold text-s-muted mb-2">{step.step}</div>
                <h3 className="text-[16px] font-semibold mb-3">{step.title}</h3>
                <p className="text-s-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="text-center mb-20">
          <h2 className="text-[20px] tracking-tight font-semibold mb-8">What They Are Built With</h2>
          <div className="flex items-center justify-center space-x-8 flex-wrap gap-4">
            {[
              'Keyword and regex checks',
              'Scripted simulations',
              'In-browser state',
              'No AI model calls',
              'No wallet needed'
            ].map((tech, i) => (
              <div
                key={i}
                className="bg-s-panel px-6 py-3 rounded-xl border border-s-line font-semibold"
              >
                {tech}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-s-panel border-s-line border rounded-xl p-12 text-center">
          <h2 className="text-[20px] tracking-tight font-semibold mb-6">Try the Demos</h2>
          <p className="text-2xl mb-8 text-s-muted">
            Open the sandbox, write some Solidity and switch on a demo panel
          </p>
          <Link
            to="/sandbox"
            className="bg-s-accent text-s-accent-ink inline-flex items-center space-x-3 px-10 py-5 rounded-xl font-semibold text-xl hover:bg-s-accent/90 transition-all"
          >
            <Rocket className="w-8 h-8" />
            <span>Start Building Now</span>
            <Sparkles className="w-6 h-6" />
          </Link>
        </div>

        {/* Footer Note */}
        <div className="text-center mt-16 text-s-accent">
          <Heart className="w-6 h-6 inline text-s-accent animate-pulse" />
          <p className="mt-4">
            Experimental demos. For real compiles, tests and deploys use the Solidity IDE.
          </p>
          <p className="text-sm mt-2 text-s-accent">
            AI Code Whisperer • Time Machine • Exploit Lab • Collaborative Arena • Gas Pattern Scanner • Dream Weaver
          </p>
        </div>
      </div>
    </div>
  );
}
