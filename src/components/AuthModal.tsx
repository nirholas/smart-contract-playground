/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Great things are built by great people like you 👏
 */

import { useState, type FormEvent } from 'react';
import { X, Mail, Lock, User, Github, Chrome, Loader } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'signin' | 'signup';
}

export default function AuthModal({ isOpen, onClose, defaultMode = 'signin' }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(defaultMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const { signIn, signUp, signInWithProvider, isLoading } = useAuthStore();

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    const result = mode === 'signin'
      ? await signIn(email, password)
      : await signUp(email, password, username);

    if (result.error) {
      setError(result.error);
    } else {
      // Success - close modal
      onClose();
      setEmail('');
      setPassword('');
      setUsername('');
    }
  };

  const handleProviderSignIn = async (provider: 'github' | 'google') => {
    setError(null);
    const result = await signInWithProvider(provider);
    if (result.error) {
      setError(result.error);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      aria-describedby="auth-modal-description"
    >
      <div className="relative w-full max-w-md bg-s-panel rounded-xl overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-s-muted hover:text-s-text transition-colors"
          aria-label="Close authentication dialog"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <h2 id="auth-modal-title" className="text-[20px] tracking-tight font-semibold mb-2">
              {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p id="auth-modal-description" className="text-s-muted">
              {mode === 'signin' 
                ? 'Sign in to save and share your projects' 
                : 'Join to unlock all features'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div 
              role="alert" 
              aria-live="polite"
              className="mb-4 p-3 bg-s-err/10 border border-s-err/30 rounded-lg text-s-err text-sm"
            >
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4" aria-label={mode === 'signin' ? 'Sign in form' : 'Sign up form'}>
            {mode === 'signup' && (
              <div>
                <label htmlFor="username" className="block text-sm font-medium mb-1">
                  Username (optional)
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-s-faint" aria-hidden="true" />
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="johndoe"
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-2 border border-s-line rounded-lg bg-s-panel focus:ring-2 focus:ring-s-accent/25 focus:border-transparent"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-s-faint" aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  aria-required="true"
                  className="w-full pl-10 pr-4 py-2 border border-s-line rounded-lg bg-s-panel focus:ring-2 focus:ring-s-accent/25 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-s-faint" aria-hidden="true" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  aria-required="true"
                  aria-describedby={mode === 'signup' ? 'password-hint' : undefined}
                  className="w-full pl-10 pr-4 py-2 border border-s-line rounded-lg bg-s-panel focus:ring-2 focus:ring-s-accent/25 focus:border-transparent"
                />
              </div>
              {mode === 'signup' && (
                <p id="password-hint" className="mt-1 text-xs text-s-muted">
                  At least 6 characters
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="bg-s-accent text-s-accent-ink w-full py-2.5 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Please wait...</span>
                </>
              ) : (
                <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-s-line" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-s-panel text-s-muted">
                Or continue with
              </span>
            </div>
          </div>

          {/* Social Sign In */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleProviderSignIn('github')}
              disabled={isLoading}
              className="flex items-center justify-center space-x-2 px-4 py-2 border border-s-line rounded-lg hover:bg-s-raised transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Github className="w-5 h-5" />
              <span>GitHub</span>
            </button>
            <button
              onClick={() => handleProviderSignIn('google')}
              disabled={isLoading}
              className="flex items-center justify-center space-x-2 px-4 py-2 border border-s-line rounded-lg hover:bg-s-raised transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Chrome className="w-5 h-5" />
              <span>Google</span>
            </button>
          </div>

          {/* Toggle Mode */}
          <div className="mt-6 text-center text-sm">
            <span className="text-s-muted">
              {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
            </span>
            <button
              onClick={() => {
                setMode(mode === 'signin' ? 'signup' : 'signin');
                setError(null);
              }}
              className="text-s-accent font-semibold hover:underline"
            >
              {mode === 'signin' ? 'Sign Up' : 'Sign In'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
