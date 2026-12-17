/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Great things are built by great people like you 👏
 */

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import {
  Box,
  Send,
  Eye,
  Loader,
  ExternalLink,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { useWalletStore } from '@/stores/walletStore';
import type { AbiItem, AbiParameter } from '@/services/solidityCompiler';
import { getErrorMessage } from '@/utils/errors';


interface ContractInteractionProps {
  contract: {
    address: string;
    abi: AbiItem[];
    network: string;
    transactionHash: string;
  } | null;
  onLog: (type: 'info' | 'success' | 'error' | 'warning', message: string) => void;
}

interface FunctionCall {
  name: string;
  inputs: AbiParameter[];
  outputs: AbiParameter[];
  stateMutability: string;
}

export default function ContractInteraction({ contract, onLog }: ContractInteractionProps) {
  const { provider } = useWalletStore();
  const [functions, setFunctions] = useState<FunctionCall[]>([]);
  const [expandedFunction, setExpandedFunction] = useState<string | null>(null);
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (contract?.abi) {
      const funcs: FunctionCall[] = [];
      for (const item of contract.abi) {
        if (item.type === 'function' && item.name) {
          funcs.push({
            name: item.name,
            inputs: item.inputs || [],
            outputs: item.outputs || [],
            stateMutability: item.stateMutability ?? 'nonpayable'
          });
        }
      }
      setFunctions(funcs);
    }
  }, [contract]);

  const handleInputChange = (funcName: string, inputName: string, value: string) => {
    setInputValues(prev => ({
      ...prev,
      [`${funcName}_${inputName}`]: value
    }));
  };

  const handleFunctionCall = async (func: FunctionCall) => {
    if (!contract || !provider) {
      onLog('error', 'Contract or provider not available');
      return;
    }

    const key = func.name;
    setLoading(prev => ({ ...prev, [key]: true }));

    try {
      const ethersProvider = new ethers.BrowserProvider(provider);
      const signer = await ethersProvider.getSigner();
      const contractInstance = new ethers.Contract(contract.address, contract.abi, signer);

      // Collect input values
      const args = func.inputs.map((input) => inputValues[`${func.name}_${input.name}`] || '');

      onLog('info', `Calling ${func.name}(${args.join(', ')})...`);

      if (func.stateMutability === 'view' || func.stateMutability === 'pure') {
        // Read-only call
        const result: unknown = await contractInstance[func.name](...args);
        setResults(prev => ({ ...prev, [key]: String(result) }));
        onLog('success', `${func.name} returned: ${String(result)}`);
      } else {
        // Transaction
        const tx = await contractInstance[func.name](...args);
        onLog('info', `Transaction sent: ${tx.hash}`);
        const receipt = await tx.wait();
        setResults(prev => ({ 
          ...prev, 
          [key]: `Transaction confirmed in block ${receipt.blockNumber}` 
        }));
        onLog('success', `Transaction confirmed: ${tx.hash}`);
      }
    } catch (error) {
      const message = getErrorMessage(error);
      onLog('error', `${func.name} failed: ${message}`);
      setResults(prev => ({ ...prev, [key]: `Error: ${message}` }));
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  if (!contract) {
    return (
      <div className="p-8 text-center">
        <Box className="w-16 h-16 mx-auto mb-4 text-s-muted" />
        <h3 className="text-[15px] font-semibold text-s-muted mb-2">
          No Contract Deployed
        </h3>
        <p className="text-sm text-s-muted">
          Compile and deploy a contract to interact with it
        </p>
      </div>
    );
  }

  return (
    <div className="p-4">
      {/* Contract Info */}
      <div className="mb-6 p-4 bg-s-raised rounded-lg">
        <h3 className="text-[14px] font-semibold text-s-muted mb-2">
          Deployed Contract
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-s-muted">Address:</span>
            <code className="text-xs bg-s-panel px-2 py-1 rounded">
              {contract.address.substring(0, 10)}...{contract.address.substring(38)}
            </code>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-s-muted">Network:</span>
            <span className="font-medium capitalize">{contract.network}</span>
          </div>
          <a
            href={`https://sepolia.etherscan.io/address/${contract.address}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-s-accent hover:underline"
          >
            View on Explorer
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Functions */}
      <div className="space-y-2">
        <h3 className="text-[14px] font-semibold text-s-muted mb-3">
          Contract Functions
        </h3>

        {functions.length === 0 ? (
          <p className="text-sm text-s-muted">No public functions found</p>
        ) : (
          functions.map((func) => {
            const key = func.name;
            const isExpanded = expandedFunction === key;
            const isReadOnly = func.stateMutability === 'view' || func.stateMutability === 'pure';

            return (
              <div
                key={key}
                className="border border-s-line rounded-lg overflow-hidden"
              >
                {/* Function Header */}
                <button
                  onClick={() => setExpandedFunction(isExpanded ? null : key)}
                  className="w-full px-4 py-3 bg-s-panel hover:bg-s-raised flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    {isReadOnly ? (
                      <Eye className="w-4 h-4 text-s-accent" />
                    ) : (
                      <Send className="w-4 h-4 text-s-ok" />
                    )}
                    <span className="font-mono text-sm font-semibold">
                      {func.name}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      isReadOnly 
                        ? 'bg-s-accent-soft text-s-accent'
                        : 'bg-s-ok/10 text-s-ok'
                    }`}>
                      {func.stateMutability}
                    </span>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>

                {/* Function Body */}
                {isExpanded && (
                  <div className="p-4 bg-s-raised border-t border-s-line">
                    {/* Inputs */}
                    {func.inputs.length > 0 && (
                      <div className="mb-4 space-y-2">
                        {func.inputs.map((input, idx) => (
                          <div key={idx}>
                            <label className="block text-xs font-medium text-s-muted mb-1">
                              {input.name || `param${idx}`}
                              <span className="ml-2 text-s-muted">({input.type})</span>
                            </label>
                            <input
                              type="text"
                              value={inputValues[`${func.name}_${input.name}`] || ''}
                              onChange={(e) => handleInputChange(func.name, input.name, e.target.value)}
                              placeholder={`Enter ${input.type}`}
                              className="w-full px-3 py-2 text-sm border border-s-line rounded bg-s-panel"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Call Button */}
                    <button
                      onClick={() => handleFunctionCall(func)}
                      disabled={loading[key]}
                      className={`w-full px-4 py-2 rounded font-medium text-sm flex items-center justify-center gap-2 ${
                        isReadOnly
                          ? 'bg-s-accent text-s-accent-ink hover:bg-s-accent/90 disabled:bg-s-raised disabled:text-s-faint'
                          : 'bg-s-ok/10 text-s-ok hover:bg-s-ok/20 disabled:bg-s-raised disabled:text-s-faint'
                      }`}
                    >
                      {loading[key] ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" />
                          {isReadOnly ? 'Reading...' : 'Sending...'}
                        </>
                      ) : (
                        <>
                          {isReadOnly ? <Eye className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                          {isReadOnly ? 'Read' : 'Write'}
                        </>
                      )}
                    </button>

                    {/* Result */}
                    {results[key] && (
                      <div className="mt-3 p-3 bg-s-panel rounded border border-s-line">
                        <div className="text-xs font-medium text-s-muted mb-1">
                          Result:
                        </div>
                        <div className="text-sm font-mono text-s-text break-all">
                          {results[key]}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
