/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 You're doing incredible things 🎯
 */

import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';
import WebSandbox from '@/components/Sandbox/WebSandbox';
import SoliditySandbox from '@/components/Sandbox/SoliditySandbox';
import { FileCode, Sparkles, Zap, Globe, ArrowRight, Home } from 'lucide-react';

type SandboxType = 'web' | 'solidity' | null;

export default function SandboxPage() {
  useSEO({
    title: 'IDE - Online Solidity & Web Development',
    description: 'Free browser-based IDE for Solidity and web development. Compile smart contracts, deploy to testnets, and build full-stack dApps with live preview.',
    path: '/ide'
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const typeParam = searchParams.get('type');
  const [selectedType, setSelectedType] = useState<SandboxType>(
    typeParam === 'web' || typeParam === 'solidity' ? typeParam : null
  );

  const selectType = (type: SandboxType) => {
    setSelectedType(type);
    if (type) {
      setSearchParams({ type });
    }
  };

  // If a type is selected, show that sandbox
  if (selectedType === 'web') {
    return <WebSandbox />;
  }

  if (selectedType === 'solidity') {
    return <SoliditySandbox />;
  }

  // Otherwise, show the selection screen
  return (
    <div className="bg-s-bg min-h-screen text-s-text">
      {/* Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center h-12 px-4 bg-s-sunken border-b border-s-line">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-1.5 text-s-muted hover:text-s-text hover:bg-s-raised rounded-lg transition-colors"
        >
          <Home className="w-4 h-4" />
          <span className="text-sm font-medium">Home</span>
        </Link>
        <div className="ml-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-s-accent" />
          <span className="text-sm font-medium text-s-text">Unified IDE</span>
        </div>
      </header>

      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-s-accent-soft rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-s-accent-soft rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-20">
        {/* Header */}
        <div className="text-center mb-16 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-s-accent-soft text-s-accent rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            <span>Premium Development Environment</span>
          </div>
          
          <h1 className="text-[28px] tracking-tight font-semibold mb-6">
            <span className="text-s-text">
              Code Sandbox
            </span>
          </h1>
          
          <p className="text-xl text-s-muted max-w-2xl mx-auto">
            Write, compile, deploy and test code in your browser, with a live preview
            for web projects and a Solidity IDE for contracts.
          </p>
        </div>

        {/* Sandbox Options */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl w-full">
          {/* Web Sandbox */}
          <button
            onClick={() => selectType('web')}
            className="group relative bg-s-panel border border-s-line rounded-xl p-8 text-left hover:border-s-accent/30 hover:bg-s-raised transition-all duration-300 overflow-hidden"
          >
            {/* Glow Effect */}
            <div className="bg-s-panel absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" />
            
            {/* Icon */}
            <div className="relative mb-6">
              <div className="bg-s-accent-soft text-s-accent w-16 h-16 rounded-xl flex items-center justify-center transition-transform">
                <Globe className="w-8 h-8 text-s-accent" />
              </div>
            </div>
            
            {/* Content */}
            <div className="relative">
              <h2 className="text-[20px] tracking-tight font-semibold mb-3 group-hover:text-s-accent transition-colors">
                Web Sandbox
              </h2>
              <p className="text-s-muted mb-6">
                Build web applications with HTML, CSS, JavaScript, React, Vue, Python, and more.
                Real-time preview with hot reloading.
              </p>
              
              {/* Features */}
              <div className="space-y-2 mb-6">
                {[
                  'Multi-file project support',
                  'Live preview with hot reload',
                  'React & Vue support',
                  'Python execution (Pyodide)',
                  'Console & DevTools',
                  'Export & share projects'
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-s-muted">
                    <Zap className="w-4 h-4 text-s-accent" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              
              {/* Languages */}
              <div className="flex flex-wrap gap-2">
                {['HTML', 'CSS', 'JS', 'React', 'Vue', 'Python'].map(lang => (
                  <span
                    key={lang}
                    className="px-2 py-1 bg-s-raised text-s-muted text-xs rounded-md"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>
            
            {/* Arrow */}
            <div className="absolute bottom-8 right-8 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all">
              <ArrowRight className="w-6 h-6 text-s-accent" />
            </div>
          </button>

          {/* Solidity Sandbox */}
          <button
            onClick={() => selectType('solidity')}
            className="group relative bg-s-panel border border-s-line rounded-xl p-8 text-left hover:border-s-accent/30 hover:bg-s-raised transition-all duration-300 overflow-hidden"
          >
            {/* Glow Effect */}
            <div className="bg-s-panel absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" />
            
            {/* Icon */}
            <div className="relative mb-6">
              <div className="bg-s-accent-soft text-s-accent w-16 h-16 rounded-xl flex items-center justify-center transition-transform">
                <FileCode className="w-8 h-8 text-s-accent" />
              </div>
            </div>
            
            {/* Content */}
            <div className="relative">
              <h2 className="text-[20px] tracking-tight font-semibold mb-3 group-hover:text-s-accent transition-colors">
                Solidity IDE
              </h2>
              <p className="text-s-muted mb-6">
                Build smart contracts with our professional Solidity development environment.
                Better than Remix.
              </p>
              
              {/* Features */}
              <div className="space-y-2 mb-6">
                {[
                  'Multiple compiler versions',
                  'Real-time compilation',
                  'Deploy to testnet/mainnet',
                  'Contract interaction UI',
                  'Transaction history',
                  'ABI & bytecode export'
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-s-muted">
                    <Zap className="w-4 h-4 text-s-accent" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              
              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                {['Solidity', 'EVM', 'Web3', 'Ethereum', 'Polygon'].map(tag => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-s-accent-soft text-s-accent text-xs rounded-md"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            
            {/* Arrow */}
            <div className="absolute bottom-8 right-8 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all">
              <ArrowRight className="w-6 h-6 text-s-accent" />
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className="mt-20 text-center text-s-muted text-sm">
          <p>Everything here runs in your browser.</p>
        </div>
      </div>
    </div>
  );
}
