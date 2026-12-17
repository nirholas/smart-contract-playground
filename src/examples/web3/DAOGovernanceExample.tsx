/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Write code that makes you proud 🏆
 */

import { useState } from 'react';
import { Vote, Users, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react';

interface Proposal {
  id: number;
  title: string;
  description: string;
  proposer: string;
  status: 'active' | 'passed' | 'rejected' | 'executed';
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
  quorum: number;
  deadline: number;
  voters: Set<string>;
}

export default function DAOGovernanceExample() {
  const [proposals, setProposals] = useState<Proposal[]>([
    {
      id: 1,
      title: 'Increase Development Fund by 10%',
      description: 'Proposal to allocate an additional 10% of treasury funds to development initiatives.',
      proposer: '0x1234...5678',
      status: 'active',
      votesFor: 15000,
      votesAgainst: 5000,
      votesAbstain: 2000,
      quorum: 20000,
      deadline: Date.now() + 86400000 * 3,
      voters: new Set(),
    },
    {
      id: 2,
      title: 'Add New Token to Whitelist',
      description: 'Propose adding MATIC token to the approved trading list.',
      proposer: '0xabcd...efgh',
      status: 'active',
      votesFor: 8000,
      votesAgainst: 12000,
      votesAbstain: 1000,
      quorum: 15000,
      deadline: Date.now() + 86400000 * 2,
      voters: new Set(),
    },
  ]);

  const [newProposal, setNewProposal] = useState({ title: '', description: '' });
  const [userAddress] = useState('0x9876...4321'); // Simulated user address
  const [votingPower] = useState(1000); // Simulated voting power

  const handleVote = (proposalId: number, voteType: 'for' | 'against' | 'abstain') => {
    setProposals(proposals.map(p => {
      if (p.id === proposalId) {
        if (p.voters.has(userAddress)) {
          alert('You have already voted on this proposal!');
          return p;
        }

        const newVoters = new Set(p.voters);
        newVoters.add(userAddress);

        return {
          ...p,
          votesFor: voteType === 'for' ? p.votesFor + votingPower : p.votesFor,
          votesAgainst: voteType === 'against' ? p.votesAgainst + votingPower : p.votesAgainst,
          votesAbstain: voteType === 'abstain' ? p.votesAbstain + votingPower : p.votesAbstain,
          voters: newVoters,
        };
      }
      return p;
    }));
  };

  const handleCreateProposal = () => {
    if (!newProposal.title || !newProposal.description) {
      alert('Please fill in all fields');
      return;
    }

    const proposal: Proposal = {
      id: proposals.length + 1,
      title: newProposal.title,
      description: newProposal.description,
      proposer: userAddress,
      status: 'active',
      votesFor: 0,
      votesAgainst: 0,
      votesAbstain: 0,
      quorum: 10000,
      deadline: Date.now() + 86400000 * 7,
      voters: new Set(),
    };

    setProposals([...proposals, proposal]);
    setNewProposal({ title: '', description: '' });
  };

  const calculateProgress = (proposal: Proposal) => {
    const totalVotes = proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain;
    return (totalVotes / proposal.quorum) * 100;
  };

  const getTimeRemaining = (deadline: number) => {
    const remaining = deadline - Date.now();
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    return `${days}d ${hours}h`;
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[28px] tracking-tight font-semibold mb-2">DAO Governance</h1>
        <p className="text-s-muted">
          Create and vote on proposals to govern the protocol
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-s-muted">Your Voting Power</span>
            <Vote className="w-5 h-5 text-s-accent" />
          </div>
          <p className="text-2xl font-semibold">{votingPower.toLocaleString()}</p>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-s-muted">Active Proposals</span>
            <TrendingUp className="w-5 h-5 text-s-accent" />
          </div>
          <p className="text-2xl font-semibold">
            {proposals.filter(p => p.status === 'active').length}
          </p>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-s-muted">Total Members</span>
            <Users className="w-5 h-5 text-s-ok" />
          </div>
          <p className="text-2xl font-semibold">1,247</p>
        </div>
      </div>

      {/* Create Proposal */}
      <div className="card mb-8">
        <h2 className="text-[17px] font-semibold mb-4">Create New Proposal</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Title</label>
            <input
              type="text"
              value={newProposal.title}
              onChange={(e) => setNewProposal({ ...newProposal, title: e.target.value })}
              placeholder="Enter proposal title"
              className="w-full px-4 py-2 rounded-lg border border-s-line bg-s-panel"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={newProposal.description}
              onChange={(e) => setNewProposal({ ...newProposal, description: e.target.value })}
              placeholder="Describe your proposal in detail"
              rows={4}
              className="w-full px-4 py-2 rounded-lg border border-s-line bg-s-panel"
            />
          </div>

          <button
            onClick={handleCreateProposal}
            className="w-full btn-primary"
          >
            Submit Proposal
          </button>
        </div>
      </div>

      {/* Proposals List */}
      <div className="space-y-4">
        <h2 className="text-[17px] font-semibold">Active Proposals</h2>
        
        {proposals.map(proposal => {
          const totalVotes = proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain;
          const forPercentage = totalVotes > 0 ? (proposal.votesFor / totalVotes) * 100 : 0;
          const againstPercentage = totalVotes > 0 ? (proposal.votesAgainst / totalVotes) * 100 : 0;
          const progress = calculateProgress(proposal);
          const hasVoted = proposal.voters.has(userAddress);

          return (
            <div key={proposal.id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-[15px] font-semibold">{proposal.title}</h3>
                    <span className={`text-xs px-2 py-1 rounded ${
                      proposal.status === 'active' ? 'bg-s-ok/10 text-s-ok' :
                      proposal.status === 'passed' ? 'bg-s-accent-soft text-s-accent' :
                      'bg-s-err/10 text-s-err'
                    }`}>
                      {proposal.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-s-muted mb-2">
                    {proposal.description}
                  </p>
                  <p className="text-xs text-s-muted">
                    Proposed by {proposal.proposer}
                  </p>
                </div>
                <div className="flex items-center text-sm text-s-muted">
                  <Clock className="w-4 h-4 mr-1" />
                  {getTimeRemaining(proposal.deadline)}
                </div>
              </div>

              {/* Voting Stats */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-s-muted">
                    Progress to Quorum: {progress.toFixed(1)}%
                  </span>
                  <span className="font-semibold">
                    {totalVotes.toLocaleString()} / {proposal.quorum.toLocaleString()} votes
                  </span>
                </div>
                <div className="w-full bg-s-raised rounded-full h-2 mb-3">
                  <div
                    className="bg-s-accent h-2 rounded-full transition-all"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="flex items-center justify-center mb-1">
                      <CheckCircle className="w-4 h-4 text-s-ok mr-1" />
                      <span className="text-xs text-s-muted">For</span>
                    </div>
                    <p className="font-semibold text-s-ok">{forPercentage.toFixed(1)}%</p>
                    <p className="text-xs text-s-muted">{proposal.votesFor.toLocaleString()}</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center mb-1">
                      <XCircle className="w-4 h-4 text-s-err mr-1" />
                      <span className="text-xs text-s-muted">Against</span>
                    </div>
                    <p className="font-semibold text-s-err">{againstPercentage.toFixed(1)}%</p>
                    <p className="text-xs text-s-muted">{proposal.votesAgainst.toLocaleString()}</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center mb-1">
                      <span className="text-xs text-s-muted">Abstain</span>
                    </div>
                    <p className="font-semibold text-s-muted">
                      {totalVotes > 0 ? ((proposal.votesAbstain / totalVotes) * 100).toFixed(1) : 0}%
                    </p>
                    <p className="text-xs text-s-muted">{proposal.votesAbstain.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Voting Buttons */}
              {proposal.status === 'active' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleVote(proposal.id, 'for')}
                    disabled={hasVoted}
                    className="bg-s-accent text-s-accent-ink flex-1 px-4 py-2 hover:bg-s-accent/90 disabled:bg-s-raised disabled:text-s-faint rounded-lg transition-colors disabled:cursor-not-allowed"
                  >
                    Vote For
                  </button>
                  <button
                    onClick={() => handleVote(proposal.id, 'against')}
                    disabled={hasVoted}
                    className="bg-s-err/10 text-s-err flex-1 px-4 py-2 hover:bg-s-err/20 disabled:bg-s-raised disabled:text-s-faint rounded-lg transition-colors disabled:cursor-not-allowed"
                  >
                    Vote Against
                  </button>
                  <button
                    onClick={() => handleVote(proposal.id, 'abstain')}
                    disabled={hasVoted}
                    className="flex-1 px-4 py-2 bg-s-panel border border-s-line hover:bg-s-line disabled:bg-s-raised disabled:text-s-faint text-s-text rounded-lg transition-colors disabled:cursor-not-allowed"
                  >
                    Abstain
                  </button>
                </div>
              )}

              {hasVoted && (
                <div className="mt-2 text-sm text-s-ok text-center">
                  ✓ You have voted on this proposal
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Demo Notice */}
      <div className="card bg-s-accent-soft border-s-accent/30 mt-6">
        <p className="text-sm text-s-text">
          <strong>Demo Mode:</strong> This is a simulation of DAO governance systems like Compound Governance or Snapshot. 
          In production, voting would be recorded on-chain with your token holdings determining voting power.
        </p>
      </div>
    </div>
  );
}
