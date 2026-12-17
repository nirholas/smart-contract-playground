/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Friendly consent for educational projects 🛡️
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Shield, 
  AlertTriangle, 
  FileText, 
  CheckCircle,
  ExternalLink,
  X,
  Sparkles,
  GraduationCap
} from 'lucide-react';

import type { ConsentTrigger } from '@/hooks/useConsent';

interface ConsentModalProps {
  trigger: ConsentTrigger;
  onAccept: () => void;
  onCancel: () => void;
}

const triggerMessages: Record<ConsentTrigger, { title: string; description: string; icon: typeof Sparkles }> = {
  wallet: {
    title: 'Connect Your Wallet',
    description: 'Before connecting your wallet, please review our terms. Your security is important to us!',
    icon: Shield
  },
  project: {
    title: 'Create a Project',
    description: 'Awesome! Before sharing with the community, please review our terms.',
    icon: Sparkles
  },
  account: {
    title: 'Create Your Account',
    description: 'Welcome! Please review our terms before joining the community.',
    icon: GraduationCap
  }
};

export default function ConsentModal({ trigger, onAccept, onCancel }: ConsentModalProps) {
  const [accepted, setAccepted] = useState(false);
  const message = triggerMessages[trigger];
  const TriggerIcon = message.icon;

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4">
      <div className="bg-s-panel rounded-xl max-w-lg w-full overflow-hidden border border-s-line animate-in fade-in zoom-in-95 duration-200">
        {/* Header - Friendly gradient */}
        <div className="bg-s-panel p-5 text-s-text relative">
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 p-1 hover:bg-s-line rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-1">
            <TriggerIcon className="w-7 h-7" />
            <h2 className="text-[17px] font-semibold">{message.title}</h2>
          </div>
          <p className="text-s-muted text-sm">
            {message.description}
          </p>
        </div>

        {/* Content - Simplified */}
        <div className="p-5 space-y-4">
          {/* Quick Summary Box */}
          <div className="bg-s-accent-soft border border-s-accent/30 rounded-lg p-4">
            <h3 className="font-semibold text-s-text mb-2 flex items-center gap-2">
              <GraduationCap className="w-4 h-4" />
              Quick Summary
            </h3>
            <ul className="text-sm text-s-muted space-y-1.5">
              <li>✅ This is a <strong>free educational project</strong></li>
              <li>✅ Code examples are for <strong>learning only</strong></li>
              <li>✅ We <strong>never</strong> ask for your private keys</li>
              <li>✅ Your code stays in <strong>your browser</strong></li>
            </ul>
          </div>

          {/* Important Note */}
          <div className="bg-s-warn/10 border border-s-warn/30 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-s-warn flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="text-s-warn">
                  <strong>Please note:</strong> Code on this platform is not audited. 
                  Always review and test thoroughly before using in production.
                </p>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="flex gap-4 text-sm">
            <Link 
              to="/terms" 
              target="_blank"
              className="inline-flex items-center gap-1 text-s-accent hover:underline"
            >
              <FileText className="w-4 h-4" />
              Terms of Service
              <ExternalLink className="w-3 h-3" />
            </Link>
            <Link 
              to="/privacy"
              target="_blank" 
              className="inline-flex items-center gap-1 text-s-accent hover:underline"
            >
              <Shield className="w-4 h-4" />
              Privacy Policy
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Checkbox & Button */}
        <div className="border-t border-s-line p-5 bg-s-raised">
          <label className="flex items-start gap-3 cursor-pointer group mb-4">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 w-5 h-5 rounded border-s-line text-s-accent focus:ring-s-accent/25"
            />
            <span className="text-sm text-s-muted group-hover:text-s-text">
              I agree to the <strong>Terms of Service</strong> and understand this is an educational platform
            </span>
          </label>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 py-3 px-4 rounded-xl font-medium text-s-muted bg-s-raised hover:bg-s-line transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onAccept}
              disabled={!accepted}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                accepted
                  ? 'bg-s-panel text-s-text'
                  : 'bg-s-raised text-s-muted cursor-not-allowed'
              }`}
            >
              {accepted ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Continue
                </>
              ) : (
                'Check the box above'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
