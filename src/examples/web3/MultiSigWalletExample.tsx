/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 The web is your canvas, code is your brush ��️
 */

import { useState } from 'react';
import { Shield, Users, CheckCircle, XCircle, Clock, Send } from 'lucide-react';

interface Transaction {
  id: number;
  to: string;
  value: number;
  description: string;
  approvals: string[];
  executed: boolean;
  timestamp: number;
}

export default function MultiSigWalletExample() {
  const owners = [
    '0x1111...1111',
    '0x2222...2222',
    '0x3333...3333',
  ];
  
  const [currentUser] = useState('0x1111...1111');
  const [requiredApprovals] = useState(2);
  const [balance] = useState(10.5);
  
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 1,
      to: '0xaaaa...bbbb',
      value: 2.5,
      description: 'Payment for development services',
      approvals: ['0x1111...1111'],
      executed: false,
      timestamp: Date.now() - 3600000,
    },
    {
      id: 2,
      to: '0xcccc...dddd',
      value: 0.5,
      description: 'Domain renewal payment',
      approvals: ['0x1111...1111', '0x2222...2222'],
      executed: false,
      timestamp: Date.now() - 7200000,
    },
  ]);

  const [newTx, setNewTx] = useState({ to: '', value: '', description: '' });

  const handleSubmitTransaction = () => {
    if (!newTx.to || !newTx.value || !newTx.description) {
      alert('Please fill all fields');
      return;
    }

    const transaction: Transaction = {
      id: transactions.length + 1,
      to: newTx.to,
      value: parseFloat(newTx.value),
      description: newTx.description,
      approvals: [currentUser],
      executed: false,
      timestamp: Date.now(),
    };

    setTransactions([...transactions, transaction]);
    setNewTx({ to: '', value: '', description: '' });
  };

  const handleApprove = (txId: number) => {
    setTransactions(transactions.map(tx => {
      if (tx.id === txId && !tx.approvals.includes(currentUser)) {
        return { ...tx, approvals: [...tx.approvals, currentUser] };
      }
      return tx;
    }));
  };

  const handleRevoke = (txId: number) => {
    setTransactions(transactions.map(tx => {
      if (tx.id === txId) {
        return { ...tx, approvals: tx.approvals.filter(a => a !== currentUser) };
      }
      return tx;
    }));
  };

  const handleExecute = (txId: number) => {
    const tx = transactions.find(t => t.id === txId);
    if (!tx || tx.approvals.length < requiredApprovals) {
      alert('Not enough approvals to execute transaction');
      return;
    }

    setTransactions(transactions.map(t => 
      t.id === txId ? { ...t, executed: true } : t
    ));
  };

  const pendingTransactions = transactions.filter(tx => !tx.executed);
  const executedTransactions = transactions.filter(tx => tx.executed);

  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[28px] tracking-tight font-semibold mb-2">Multi-Signature Wallet</h1>
        <p className="text-s-muted">
          Secure wallet requiring multiple approvals for transactions
        </p>
      </div>

      {/* Wallet Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-s-muted">Wallet Balance</span>
            <Shield className="w-5 h-5 text-s-accent" />
          </div>
          <p className="text-2xl font-semibold">{balance} ETH</p>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-s-muted">Owners</span>
            <Users className="w-5 h-5 text-s-accent" />
          </div>
          <p className="text-2xl font-semibold">{owners.length}</p>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-s-muted">Required Approvals</span>
            <CheckCircle className="w-5 h-5 text-s-ok" />
          </div>
          <p className="text-2xl font-semibold">{requiredApprovals} / {owners.length}</p>
        </div>
      </div>

      {/* Submit New Transaction */}
      <div className="card mb-8">
        <h2 className="text-[17px] font-semibold mb-4">Submit New Transaction</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Recipient Address</label>
            <input
              type="text"
              value={newTx.to}
              onChange={(e) => setNewTx({ ...newTx, to: e.target.value })}
              placeholder="0x..."
              className="w-full px-4 py-2 rounded-lg border border-s-line bg-s-panel"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Amount (ETH)</label>
            <input
              type="number"
              value={newTx.value}
              onChange={(e) => setNewTx({ ...newTx, value: e.target.value })}
              placeholder="0.0"
              className="w-full px-4 py-2 rounded-lg border border-s-line bg-s-panel"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <input
              type="text"
              value={newTx.description}
              onChange={(e) => setNewTx({ ...newTx, description: e.target.value })}
              placeholder="Payment purpose"
              className="w-full px-4 py-2 rounded-lg border border-s-line bg-s-panel"
            />
          </div>

          <button
            onClick={handleSubmitTransaction}
            className="w-full btn-primary flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            Submit Transaction
          </button>
        </div>
      </div>

      {/* Pending Transactions */}
      <div className="mb-8">
        <h2 className="text-[17px] font-semibold mb-4">Pending Transactions</h2>
        
        {pendingTransactions.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-s-muted">No pending transactions</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingTransactions.map(tx => {
              const hasApproved = tx.approvals.includes(currentUser);
              const canExecute = tx.approvals.length >= requiredApprovals;

              return (
                <div key={tx.id} className="card">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{tx.description}</h3>
                      <p className="text-sm text-s-muted mb-1">
                        To: <span className="font-mono text-xs">{tx.to}</span>
                      </p>
                      <p className="text-sm text-s-muted">
                        Amount: <span className="font-semibold">{tx.value} ETH</span>
                      </p>
                    </div>
                    <div className="flex items-center text-xs text-s-muted">
                      <Clock className="w-3 h-3 mr-1" />
                      {getTimeAgo(tx.timestamp)}
                    </div>
                  </div>

                  {/* Approval Status */}
                  <div className="mb-4 p-3 bg-s-raised rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Approvals</span>
                      <span className="text-sm font-semibold">
                        {tx.approvals.length} / {requiredApprovals}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {owners.map(owner => {
                        const hasApproved = tx.approvals.includes(owner);
                        return (
                          <div key={owner} className="flex items-center justify-between text-sm">
                            <span className="font-mono text-xs">{owner}</span>
                            {hasApproved ? (
                              <CheckCircle className="w-4 h-4 text-s-ok" />
                            ) : (
                              <XCircle className="w-4 h-4 text-s-faint" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    {!hasApproved ? (
                      <button
                        onClick={() => handleApprove(tx.id)}
                        className="bg-s-accent text-s-accent-ink flex-1 px-4 py-2 hover:bg-s-accent/90 rounded-lg transition-colors"
                      >
                        Approve
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRevoke(tx.id)}
                        className="bg-s-warn/10 text-s-warn flex-1 px-4 py-2 hover:bg-s-warn/20 rounded-lg transition-colors"
                      >
                        Revoke Approval
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleExecute(tx.id)}
                      disabled={!canExecute}
                      className="bg-s-accent text-s-accent-ink flex-1 px-4 py-2 hover:bg-s-accent/90 disabled:bg-s-raised disabled:text-s-faint rounded-lg transition-colors disabled:cursor-not-allowed"
                    >
                      Execute
                    </button>
                  </div>
                  
                  {canExecute && (
                    <p className="text-xs text-s-ok text-center mt-2">
                      ✓ Ready to execute
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Transaction History */}
      {executedTransactions.length > 0 && (
        <div>
          <h2 className="text-[17px] font-semibold mb-4">Transaction History</h2>
          <div className="space-y-2">
            {executedTransactions.map(tx => (
              <div key={tx.id} className="card bg-s-raised">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{tx.description}</p>
                    <p className="text-xs text-s-muted">
                      {tx.value} ETH → {tx.to}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-s-muted">{getTimeAgo(tx.timestamp)}</span>
                    <CheckCircle className="w-4 h-4 text-s-ok" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Demo Notice */}
      <div className="card bg-s-accent-soft border-s-accent/30 mt-6">
        <p className="text-sm text-s-text">
          <strong>Demo Mode:</strong> This is a simulation of multi-signature wallets like Gnosis Safe. 
          In production, transactions would require multiple on-chain signatures before execution, providing enhanced security for shared funds.
        </p>
      </div>
    </div>
  );
}
