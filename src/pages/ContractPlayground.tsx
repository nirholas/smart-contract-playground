/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Crafting digital magic since day one ✨
 */

import { defineStudioThemes, studioTheme } from '@/studio/monacoTheme';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Editor, { type OnMount } from '@monaco-editor/react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Circle,
  Code2,
  Copy,
  Download,
  FileCode,
  Loader2,
  Play,
  Rocket,
  Search,
  Sparkles,
  Square,
  Wand2,
  XCircle,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { useThemeStore } from '@/stores/themeStore';
import { contractTemplates, type ContractTemplate } from '@/utils/contractTemplates';
import { SolidityCompiler, type CompileError, type CompiledContract } from '@/services/solidityCompiler';
import {
  MAX_PROMPT_CHARS,
  MIN_PROMPT_CHARS,
  formatErrorsForRepair,
  requestGeneratedContract,
} from '@/services/contractGenerator';
import { positionOfByteOffset } from '@/utils/abiArgs';
import { mainContractName } from '@/utils/solidityText';
import { handOffToIde } from '@/utils/ideHandoff';
import { cn, copyToClipboard } from '@/utils/helpers';
import { getErrorMessage } from '@/utils/errors';
import type { MonacoEditor } from '@/types/monaco';

// =============================================================================
// TYPES AND CONSTANTS
// =============================================================================

type GenerationStage = 'idle' | 'writing' | 'compiling' | 'repairing' | 'recompiling';

type CodeOrigin =
  | { kind: 'ai'; prompt: string; model: string; repaired: boolean }
  | { kind: 'template'; template: ContractTemplate }
  | { kind: 'scratch' };

interface CompilerMessage {
  severity: 'error' | 'warning';
  message: string;
  formattedMessage?: string;
  file?: string;
  line?: number;
  column?: number;
  endLine?: number;
  endColumn?: number;
}

interface PlaygroundCompileResult {
  success: boolean;
  /** True when solc itself could not be loaded, so there is nothing for the AI to fix. */
  loadFailed: boolean;
  fileName: string;
  source: string;
  errors: CompilerMessage[];
  warnings: CompilerMessage[];
  contracts: CompiledContract[];
  compilerVersion?: string;
  compileTime: number;
}

/** Contract size limit from EIP-170. Larger runtime code cannot be deployed. */
const MAX_RUNTIME_BYTES = 24_576;

const EXAMPLE_PROMPTS = [
  'An ERC-20 token with a capped supply of 1,000,000, owner-only minting and holder burning',
  'An escrow where a buyer deposits ETH for a seller and an arbiter can release or refund it',
  'A staking contract that pays rewards in the staked ERC-20 token at a fixed rate per second',
  'An NFT collection with a max supply of 500, a 0.01 ETH mint price and owner withdrawals',
  'A DAO where token holders create proposals and vote, with a 3 day voting period',
];

const SCRATCH_CONTRACT = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MyContract {
}
`;

const STAGES: { id: Exclude<GenerationStage, 'idle'>; label: string }[] = [
  { id: 'writing', label: 'Writing the contract' },
  { id: 'compiling', label: 'Compiling with solc' },
  { id: 'repairing', label: 'Fixing compiler errors' },
  { id: 'recompiling', label: 'Compiling the fix' },
];

/** Only Solidity templates: the Rust/Anchor ones cannot compile here. */
const SOLIDITY_TEMPLATES = contractTemplates.filter((template) => /\bpragma\s+solidity\b/.test(template.code));

const CATEGORY_LABELS: Record<ContractTemplate['category'], string> = {
  token: 'Tokens',
  nft: 'NFTs',
  defi: 'DeFi',
  dao: 'DAO',
  security: 'Security',
  bridge: 'Bridges',
  other: 'Utilities',
};

const DIFFICULTY_STYLES: Record<ContractTemplate['difficulty'], string> = {
  beginner: 'bg-s-ok/10 text-s-ok',
  intermediate: 'bg-s-warn/10 text-s-warn',
  advanced: 'bg-s-err/10 text-s-err',
};

const fileNameFor = (code: string, preferred?: string | null) => `${preferred || mainContractName(code) || 'Contract'}.sol`;
const byteLength = (hex: string) => Math.max(0, (hex.length - 2) / 2);
const modelLabel = (model: string) => model.split('/').pop() ?? model;

function constructorSignature(contract: CompiledContract): string {
  const ctor = contract.abi.find((item) => item.type === 'constructor');
  const params = (ctor?.inputs ?? []).map((input) => `${input.type}${input.name ? ` ${input.name}` : ''}`);
  return `constructor(${params.join(', ')})${ctor?.stateMutability === 'payable' ? ' payable' : ''}`;
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function ContractPlayground() {
  const { mode } = useThemeStore();
  const navigate = useNavigate();

  useSEO({
    title: 'AI Contract Playground',
    description:
      'Describe a smart contract in plain English. AI writes the Solidity, the real solc compiler checks it, and the IDE deploys it to an in-browser EVM or your wallet.',
    path: '/playground',
  });

  const [prompt, setPrompt] = useState('');
  const [code, setCode] = useState('');
  const [fileName, setFileName] = useState('Contract.sol');
  const [origin, setOrigin] = useState<CodeOrigin | null>(null);
  /** The code as last placed in the editor by a template or the AI, to tell when the user has edited it. */
  const [appliedCode, setAppliedCode] = useState('');

  const [stage, setStage] = useState<GenerationStage>('idle');
  const [stagesReached, setStagesReached] = useState<GenerationStage[]>([]);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const [isCompiling, setIsCompiling] = useState(false);
  const [compileProgress, setCompileProgress] = useState<string | null>(null);
  const [result, setResult] = useState<PlaygroundCompileResult | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | ContractTemplate['category']>('all');
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const promptRef = useRef<HTMLTextAreaElement | null>(null);
  const editorRef = useRef<MonacoEditor | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);

  const compiler = useMemo(() => new SolidityCompiler({ onProgress: setCompileProgress }), []);
  const isGenerating = stage !== 'idle';
  const isBusy = isGenerating || isCompiling;
  const resultIsCurrent = result !== null && result.source === code && result.fileName === fileName;

  useEffect(() => () => abortRef.current?.abort(), []);

  // A real clock while the model works, so a 20 second wait never looks frozen.
  useEffect(() => {
    if (!isGenerating) return;
    const startedAt = Date.now();
    setElapsed(0);
    const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  // ---------------------------------------------------------------------------
  // TEMPLATES
  // ---------------------------------------------------------------------------

  const categories = useMemo(() => {
    const counts = new Map<ContractTemplate['category'], number>();
    for (const template of SOLIDITY_TEMPLATES) counts.set(template.category, (counts.get(template.category) ?? 0) + 1);
    return [...counts.entries()].map(([id, count]) => ({ id, label: CATEGORY_LABELS[id], count }));
  }, []);

  const filteredTemplates = useMemo(() => {
    const query = search.trim().toLowerCase();
    return SOLIDITY_TEMPLATES.filter((template) => {
      if (category !== 'all' && template.category !== category) return false;
      if (!query) return true;
      return (
        template.name.toLowerCase().includes(query) ||
        template.description.toLowerCase().includes(query) ||
        template.examplePrompts.some((example) => example.toLowerCase().includes(query))
      );
    });
  }, [search, category]);

  // ---------------------------------------------------------------------------
  // EDITOR AND COMPILER
  // ---------------------------------------------------------------------------

  const hasUnsavedEdits = code.trim() !== '' && code !== appliedCode;

  const confirmReplace = () =>
    !hasUnsavedEdits || window.confirm('Replace the contract in the editor? Your edits will be lost unless you copy or download them first.');

  const applyCode = useCallback((next: string, name: string, nextOrigin: CodeOrigin) => {
    setCode(next);
    setAppliedCode(next);
    setFileName(name);
    setOrigin(nextOrigin);
    setResult(null);
    setNotice(null);
  }, []);

  const runCompile = useCallback(
    async (source: string, name: string): Promise<PlaygroundCompileResult> => {
      setIsCompiling(true);
      setCompileProgress(null);
      const startedAt = performance.now();

      const toMessage = (error: CompileError): CompilerMessage => {
        const location = error.sourceLocation;
        const message: CompilerMessage = {
          severity: error.type,
          message: error.message,
          formattedMessage: error.formattedMessage,
          file: location?.file,
        };
        if (location && location.file === name && location.start >= 0) {
          const start = positionOfByteOffset(source, location.start);
          const end = positionOfByteOffset(source, Math.max(location.end, location.start + 1));
          Object.assign(message, { line: start.line, column: start.column, endLine: end.line, endColumn: end.column });
        }
        return message;
      };

      let next: PlaygroundCompileResult;
      try {
        const output = await compiler.compile({ source, filename: name, optimize: true, runs: 200 });
        const errors = output.errors.map(toMessage);
        if (errors.length === 0 && output.contracts.length === 0) {
          errors.push({ severity: 'error', message: 'No contract, library or interface found. Add one and compile again.' });
        }
        next = {
          success: output.success && errors.length === 0,
          loadFailed: false,
          fileName: name,
          source,
          errors,
          warnings: output.warnings.map(toMessage),
          contracts: output.contracts,
          compilerVersion: output.compilerVersion,
          compileTime: Math.round(performance.now() - startedAt),
        };
      } catch (error) {
        next = {
          success: false,
          loadFailed: true,
          fileName: name,
          source,
          errors: [
            {
              severity: 'error',
              message: `Could not load the Solidity compiler: ${getErrorMessage(error).replace(/\.$/, '')}. Check your connection and compile again.`,
            },
          ],
          warnings: [],
          contracts: [],
          compileTime: Math.round(performance.now() - startedAt),
        };
      }
      setResult(next);
      setIsCompiling(false);
      return next;
    },
    [compiler]
  );

  const compileCurrent = useCallback(
    (liveSource?: string) => {
      const source = liveSource ?? code;
      if (!source.trim() || isBusy) return;
      if (source !== code) setCode(source);
      void runCompile(source, fileName);
    },
    [code, fileName, isBusy, runCompile]
  );

  // Monaco keeps the Ctrl+S command registered at mount, so it calls through a ref.
  const compileRef = useRef(compileCurrent);
  compileRef.current = compileCurrent;

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => compileRef.current(editor.getValue()));
  };

  // Error and warning underlines for the compiled file; cleared once the code changes.
  useEffect(() => {
    const monaco = monacoRef.current;
    const model = editorRef.current?.getModel();
    if (!monaco || !model) return;
    const messages = resultIsCurrent && result ? [...result.errors, ...result.warnings] : [];
    monaco.editor.setModelMarkers(
      model,
      'solc',
      messages
        .filter((m) => m.line !== undefined)
        .map((m) => ({
          severity: m.severity === 'error' ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
          message: m.message,
          startLineNumber: m.line ?? 1,
          startColumn: m.column ?? 1,
          endLineNumber: m.endLine ?? m.line ?? 1,
          endColumn: m.endColumn ?? (m.column ?? 1) + 1,
        }))
    );
  }, [result, resultIsCurrent, code]);

  const revealMessage = (message: CompilerMessage) => {
    const editor = editorRef.current;
    if (!editor || !message.line) return;
    editor.revealLineInCenter(message.line);
    editor.setPosition({ lineNumber: message.line, column: message.column ?? 1 });
    editor.focus();
  };

  // ---------------------------------------------------------------------------
  // AI GENERATION
  // ---------------------------------------------------------------------------

  /** Ask the model to fix `source` using the compiler errors, then compile the answer. */
  const repairAndRecompile = async (
    description: string,
    source: string,
    failed: PlaygroundCompileResult,
    signal: AbortSignal,
    model?: string
  ) => {
    setStage('repairing');
    setStagesReached((prev) => [...prev, 'repairing']);
    const fixed = await requestGeneratedContract(
      { prompt: description, repair: { code: source, errors: formatErrorsForRepair(failed.errors) } },
      { signal }
    );
    if (signal.aborted) return;
    const name = fileNameFor(fixed.code, fixed.contractName);
    applyCode(fixed.code, name, { kind: 'ai', prompt: description, model: fixed.model ?? model, repaired: true });
    setStage('recompiling');
    setStagesReached((prev) => [...prev, 'recompiling']);
    await runCompile(fixed.code, name);
  };

  const startJob = () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setGenerationError(null);
    setNotice(null);
    return controller;
  };

  const finishJob = (controller: AbortController, error?: unknown) => {
    if (abortRef.current !== controller) return;
    abortRef.current = null;
    setStage('idle');
    if (error !== undefined && !controller.signal.aborted) {
      setGenerationError(getErrorMessage(error, 'Generation failed. Try again.'));
    }
  };

  const handleGenerate = async () => {
    const description = prompt.trim();
    if (description.length < MIN_PROMPT_CHARS) {
      setGenerationError(`Describe the contract in at least ${MIN_PROMPT_CHARS} characters.`);
      promptRef.current?.focus();
      return;
    }
    if (isBusy || !confirmReplace()) return;

    const controller = startJob();
    setStage('writing');
    setStagesReached(['writing']);
    try {
      const generated = await requestGeneratedContract({ prompt: description }, { signal: controller.signal });
      if (controller.signal.aborted) return;
      const name = fileNameFor(generated.code, generated.contractName);
      applyCode(generated.code, name, { kind: 'ai', prompt: description, model: generated.model, repaired: false });

      setStage('compiling');
      setStagesReached((prev) => [...prev, 'compiling']);
      const compiled = await runCompile(generated.code, name);
      if (!compiled.success && !compiled.loadFailed && !controller.signal.aborted) {
        await repairAndRecompile(description, generated.code, compiled, controller.signal, generated.model);
      }
      finishJob(controller);
    } catch (error) {
      finishJob(controller, error);
    }
  };

  const handleFixWithAi = async () => {
    if (!result || result.success || result.loadFailed || isBusy) return;
    const description =
      origin?.kind === 'ai'
        ? origin.prompt
        : `Fix the compiler errors in this ${fileName.replace(/\.sol$/, '')} contract without changing what it does.`;
    const controller = startJob();
    setStagesReached([]);
    try {
      await repairAndRecompile(description, result.source, result, controller.signal, origin?.kind === 'ai' ? origin.model : undefined);
      finishJob(controller);
    } catch (error) {
      finishJob(controller, error);
    }
  };

  const cancelGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStage('idle');
    setNotice('Generation cancelled.');
  };

  // ---------------------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------------------

  const selectTemplate = (template: ContractTemplate) => {
    if (isGenerating || !confirmReplace()) return;
    applyCode(template.code, fileNameFor(template.code), { kind: 'template', template });
    setGenerationError(null);
  };

  const startFromScratch = () => {
    applyCode(SCRATCH_CONTRACT, 'MyContract.sol', { kind: 'scratch' });
    window.setTimeout(() => editorRef.current?.focus(), 0);
  };

  const applyExample = (example: string) => {
    setPrompt(example);
    setGenerationError(null);
    promptRef.current?.focus();
  };

  const handleCopy = async () => {
    if (await copyToClipboard(code)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      setNotice('Copying was blocked by the browser. Select the code in the editor and copy it manually.');
    }
  };

  const handleDownload = () => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openInIde = () => {
    if (!code.trim()) return;
    if (!handOffToIde({ name: fileName, content: code })) {
      setNotice('Your browser blocked session storage, so the IDE cannot receive this contract. Copy it and paste it into the IDE instead.');
      return;
    }
    navigate('/ide?type=solidity');
  };

  // ---------------------------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------------------------

  const deployable = result?.contracts.filter((contract) => contract.bytecode.length > 2) ?? [];
  const nonDeployable = result?.contracts.filter((contract) => contract.bytecode.length <= 2) ?? [];
  const canFix = resultIsCurrent && result !== null && !result.success && !result.loadFailed;

  return (
    <div className="flex flex-col lg:h-[calc(100vh-4rem)] bg-s-raised">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 bg-s-panel border-b border-s-line">
        <Sparkles className="w-6 h-6 text-s-accent" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <h1 className="text-[28px] tracking-tight font-semibold leading-tight">AI Contract Playground</h1>
          <p className="text-xs text-s-muted">
            Describe a contract, AI writes it, the real solc compiler checks it, and the IDE deploys it.
          </p>
        </div>
        <Link
          to="/ide?type=solidity"
          className="text-sm px-3 py-1.5 rounded-lg text-s-muted hover:bg-s-raised active:bg-s-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent transition-colors"
        >
          Open the Solidity IDE
        </Link>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row lg:overflow-hidden">
        {/* Sidebar */}
        <aside className="lg:w-96 flex-shrink-0 bg-s-panel border-b lg:border-b-0 lg:border-r border-s-line flex flex-col lg:overflow-hidden">
          {/* AI generator */}
          <section className="p-4 border-b border-s-line" aria-labelledby="ai-generator-heading">
            <h2 id="ai-generator-heading" className="text-base font-semibold mb-2 flex items-center">
              <Wand2 className="w-4 h-4 mr-2 text-s-accent" aria-hidden="true" />
              Describe your contract
            </h2>
            <label htmlFor="contract-prompt" className="sr-only">
              Contract description
            </label>
            <textarea
              id="contract-prompt"
              ref={promptRef}
              value={prompt}
              maxLength={MAX_PROMPT_CHARS}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (generationError) setGenerationError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  void handleGenerate();
                }
              }}
              disabled={isGenerating}
              placeholder="For example: a crowdfunding contract with a goal, a deadline and refunds if the goal is missed"
              className="w-full h-28 p-2.5 text-sm rounded-lg border border-s-line bg-s-panel resize-none focus:outline-none focus:ring-2 focus:ring-s-accent/25 focus:border-transparent disabled:opacity-60"
            />
            <div className="flex items-center justify-between mt-1 text-xs text-s-muted">
              <span>Ctrl+Enter to generate</span>
              <span>
                {prompt.length}/{MAX_PROMPT_CHARS}
              </span>
            </div>

            {isGenerating ? (
              <button
                type="button"
                onClick={cancelGeneration}
                className="w-full mt-2 py-2 text-sm rounded-lg border border-s-line hover:bg-s-raised active:bg-s-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent flex items-center justify-center transition-colors"
              >
                <Square className="w-4 h-4 mr-2" aria-hidden="true" />
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleGenerate()}
                disabled={isCompiling || prompt.trim().length === 0}
                className="w-full mt-2 btn-primary py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent focus-visible:ring-offset-2 focus-visible:ring-offset-s-bg"
              >
                <Sparkles className="w-4 h-4 mr-2" aria-hidden="true" />
                Generate contract
              </button>
            )}

            {isGenerating && (
              <div className="mt-3 p-3 rounded-lg bg-s-accent-soft border border-s-accent/30" role="status" aria-live="polite">
                <ol className="space-y-1.5">
                  {STAGES.filter((s) => stagesReached.includes(s.id) || s.id === 'writing' || s.id === 'compiling').map((s) => {
                    const active = stage === s.id;
                    const done = stagesReached.includes(s.id) && !active;
                    return (
                      <li key={s.id} className="flex items-center text-sm">
                        {active ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin text-s-accent" aria-hidden="true" />
                        ) : done ? (
                          <CheckCircle className="w-4 h-4 mr-2 text-s-ok" aria-hidden="true" />
                        ) : (
                          <Circle className="w-4 h-4 mr-2 text-s-faint" aria-hidden="true" />
                        )}
                        <span className={active ? 'font-medium' : done ? 'text-s-muted' : 'text-s-muted'}>
                          {s.label}
                          {active && s.id.endsWith('compiling') && compileProgress ? `: ${compileProgress}` : ''}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-2 text-xs text-s-muted">
                  {elapsed}s elapsed. The model usually needs 10 to 30 seconds.
                </p>
              </div>
            )}

            {generationError && (
              <div className="mt-3 flex items-start gap-2 p-3 rounded-lg bg-s-err/10 border border-s-err/30" role="alert">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-s-err" aria-hidden="true" />
                <p className="text-sm text-s-text">{generationError}</p>
              </div>
            )}

            {!isGenerating && (
              <div className="mt-3">
                <p className="text-xs font-medium text-s-muted mb-1">Try one of these:</p>
                <div className="space-y-1">
                  {EXAMPLE_PROMPTS.slice(0, 3).map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => applyExample(example)}
                      className="w-full text-left p-1.5 text-xs rounded bg-s-raised hover:bg-s-raised active:bg-s-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent transition-colors"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Templates */}
          <section className="flex-1 lg:overflow-auto p-4 max-h-[28rem] lg:max-h-none overflow-auto" aria-labelledby="templates-heading">
            <h2 id="templates-heading" className="text-base font-semibold mb-2 flex items-center">
              <FileCode className="w-4 h-4 mr-2" aria-hidden="true" />
              Or start from a template
              <span className="ml-auto text-xs font-normal text-s-muted">{SOLIDITY_TEMPLATES.length} Solidity templates</span>
            </h2>
            <div className="relative mb-3">
              <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-s-faint" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates"
                aria-label="Search templates"
                className="w-full pl-8 pr-2 py-2 text-sm rounded-lg border border-s-line bg-s-panel focus:outline-none focus:ring-2 focus:ring-s-accent/25 focus:border-transparent"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3" role="group" aria-label="Template category">
              {[{ id: 'all' as const, label: 'All', count: SOLIDITY_TEMPLATES.length }, ...categories].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  aria-pressed={category === c.id}
                  className={cn(
                    'px-2.5 py-1 text-xs rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent',
                    category === c.id
                      ? 'bg-s-accent text-s-accent-ink border-s-accent'
                      : 'border-s-line hover:bg-s-raised active:bg-s-line'
                  )}
                >
                  {c.label} <span className="opacity-70">{c.count}</span>
                </button>
              ))}
            </div>

            {filteredTemplates.length === 0 ? (
              <div className="text-center py-8 px-4 text-sm text-s-muted">
                <p className="font-medium mb-1">No template matches &ldquo;{search}&rdquo;.</p>
                <p className="mb-3">Describe it above and the AI will write it, or clear the search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('all');
                  }}
                  className="px-3 py-1.5 text-xs rounded-lg border border-s-line hover:bg-s-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <ul className="space-y-2">
                {filteredTemplates.map((template) => {
                  const selected = origin?.kind === 'template' && origin.template.id === template.id;
                  return (
                    <li key={template.id}>
                      <button
                        type="button"
                        onClick={() => selectTemplate(template)}
                        disabled={isGenerating}
                        aria-current={selected ? 'true' : undefined}
                        className={cn(
                          'w-full text-left p-3 rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent disabled:opacity-60 disabled:cursor-not-allowed',
                          selected
                            ? 'border-s-accent bg-s-accent-soft'
                            : 'border-s-line hover:border-s-accent/30 hover:bg-s-raised active:bg-s-line'
                        )}
                      >
                        <div className="font-medium text-sm mb-1">{template.name}</div>
                        <div className="text-xs text-s-muted line-clamp-2">{template.description}</div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={cn('text-xs px-2 py-0.5 rounded', DIFFICULTY_STYLES[template.difficulty])}>
                            {template.difficulty}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-s-accent-soft text-s-accent">
                            {CATEGORY_LABELS[template.category]}
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>

        {/* Main */}
        <main className="flex-1 flex flex-col min-w-0 lg:overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 px-4 py-2 bg-s-panel border-b border-s-line">
            <span className="flex items-center text-sm font-mono text-s-muted mr-auto min-w-0">
              <Code2 className="w-4 h-4 mr-1.5 flex-shrink-0" aria-hidden="true" />
              <span className="truncate">{code ? fileName : 'No contract yet'}</span>
              {hasUnsavedEdits && <span className="ml-2 text-xs text-s-muted font-sans">edited</span>}
            </span>
            <button
              type="button"
              onClick={() => compileCurrent()}
              disabled={!code.trim() || isBusy}
              title="Compile (Ctrl+S)"
              className="btn-secondary text-sm flex items-center disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent"
            >
              {isCompiling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> : <Play className="w-4 h-4 mr-2" aria-hidden="true" />}
              {isCompiling ? 'Compiling...' : 'Compile'}
            </button>
            {canFix && (
              <button
                type="button"
                onClick={() => void handleFixWithAi()}
                disabled={isBusy}
                className="text-sm flex items-center px-3 py-2 rounded-lg border border-s-accent/30 text-s-muted hover:bg-s-raised active:bg-s-raised disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent transition-colors"
              >
                <Wand2 className="w-4 h-4 mr-2" aria-hidden="true" />
                Fix with AI
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleCopy()}
              disabled={!code.trim()}
              className="text-sm flex items-center px-2.5 py-2 rounded-lg text-s-muted hover:bg-s-raised active:bg-s-line disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent transition-colors"
            >
              {copied ? <CheckCircle className="w-4 h-4 mr-1.5 text-s-ok" aria-hidden="true" /> : <Copy className="w-4 h-4 mr-1.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!code.trim()}
              className="text-sm flex items-center px-2.5 py-2 rounded-lg text-s-muted hover:bg-s-raised active:bg-s-line disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent transition-colors"
            >
              <Download className="w-4 h-4 mr-1.5" aria-hidden="true" />
              Download
            </button>
            <button
              type="button"
              onClick={openInIde}
              disabled={!code.trim() || isGenerating}
              className="btn-primary text-sm flex items-center disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent focus-visible:ring-offset-2 focus-visible:ring-offset-s-bg"
            >
              <Rocket className="w-4 h-4 mr-2" aria-hidden="true" />
              Deploy &amp; test in IDE
            </button>
          </div>

          {/* Where the code came from */}
          {origin?.kind === 'ai' && code && (
            <div className="px-4 py-2 text-xs bg-s-warn/10 border-b border-s-warn/30 text-s-warn flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>
                Written by {modelLabel(origin.model)} on Cloudflare Workers AI from your description
                {origin.repaired ? ', then corrected once using the compiler errors' : ''}. AI code can be wrong in ways a
                compiler cannot catch: read it, test it in the IDE, and get an audit before it holds real funds.
              </span>
            </div>
          )}
          {origin?.kind === 'template' && code && (
            <div className="px-4 py-2 text-xs bg-s-raised border-b border-s-line text-s-muted">
              <span className="font-medium">{origin.template.name}:</span> {origin.template.description}
            </div>
          )}
          {notice && (
            <div className="px-4 py-2 text-xs bg-s-accent-soft border-b border-s-accent/30 text-s-accent" role="status">
              {notice}
            </div>
          )}

          {/* Editor or empty state */}
          <div className="h-[60vh] lg:h-auto lg:flex-1 min-h-0 bg-s-panel">
            {code || origin ? (
              <Editor
                height="100%"
                language="sol"
                path={fileName}
                value={code}
                onChange={(value) => setCode(value ?? '')}
                onMount={handleEditorMount}
                theme={studioTheme(mode)}
                beforeMount={defineStudioThemes}
                loading={<div className="h-full w-full animate-pulse bg-s-raised" aria-label="Loading editor" />}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 4,
                  wordWrap: 'on',
                  readOnly: isGenerating,
                }}
              />
            ) : (
              <div className="h-full flex items-center justify-center p-6">
                <div className="max-w-lg text-center">
                  <Sparkles className="w-10 h-10 mx-auto mb-3 text-s-accent" aria-hidden="true" />
                  <h2 className="text-lg font-semibold mb-2">Start with a description or a template</h2>
                  <p className="text-sm text-s-muted mb-4">
                    Write what the contract should do in the box on the left and press Generate. The AI writes Solidity,
                    the compiler checks it, and any compile errors are sent back to the AI to fix. You can also pick one of
                    the templates or write your own.
                  </p>
                  <div className="space-y-2 mb-4">
                    {EXAMPLE_PROMPTS.slice(3).map((example) => (
                      <button
                        key={example}
                        type="button"
                        onClick={() => applyExample(example)}
                        className="w-full text-left px-3 py-2 text-sm rounded-lg border border-s-line hover:border-s-accent/30 hover:bg-s-raised active:bg-s-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent transition-colors"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={startFromScratch}
                    className="text-sm px-3 py-1.5 rounded-lg text-s-muted hover:bg-s-raised active:bg-s-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent transition-colors"
                  >
                    Write from scratch
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Compile results */}
          {(code || result) && (
            <section
              className="lg:h-60 flex-shrink-0 overflow-auto border-t border-s-line bg-s-panel p-4"
              aria-labelledby="compile-results-heading"
              aria-live="polite"
            >
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <h2 id="compile-results-heading" className="sr-only">
                  Compiler output
                </h2>
                {isCompiling ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-s-accent" aria-hidden="true" />
                    <span className="text-sm font-medium">{compileProgress ?? 'Compiling...'}</span>
                  </>
                ) : !result ? (
                  <span className="text-sm text-s-muted">
                    Not compiled yet. Press Compile or Ctrl+S to check the contract with the real Solidity compiler.
                  </span>
                ) : result.success ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-s-ok" aria-hidden="true" />
                    <span className="text-sm font-medium">
                      Compiled with solc {result.compilerVersion} in {result.compileTime}ms
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-s-err" aria-hidden="true" />
                    <span className="text-sm font-medium">
                      {result.loadFailed
                        ? 'The compiler did not load'
                        : `Compilation failed with ${result.errors.length} error${result.errors.length === 1 ? '' : 's'}`}
                    </span>
                    {canFix && (
                      <span className="text-xs text-s-muted">Fix the code, or press Fix with AI.</span>
                    )}
                  </>
                )}
                {result && !isCompiling && !resultIsCurrent && (
                  <span className="text-xs px-2 py-0.5 rounded bg-s-raised text-s-muted">
                    The code changed since this compile
                  </span>
                )}
              </div>

              {isCompiling && (
                <div className="space-y-2" aria-hidden="true">
                  <div className="h-4 w-2/3 rounded bg-s-raised animate-pulse" />
                  <div className="h-4 w-1/2 rounded bg-s-raised animate-pulse" />
                </div>
              )}

              {result && !isCompiling && (
                <div className="space-y-3">
                  {[...result.errors, ...result.warnings].length > 0 && (
                    <ul className="space-y-1.5">
                      {[...result.errors, ...result.warnings].map((message, i) => {
                        const clickable = resultIsCurrent && message.line !== undefined;
                        const body = (
                          <>
                            {message.severity === 'error' ? (
                              <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-s-err" aria-hidden="true" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-s-warn" aria-hidden="true" />
                            )}
                            <span className="min-w-0">
                              {message.line !== undefined && (
                                <span className="font-mono text-xs text-s-muted mr-2">
                                  {message.file}:{message.line}:{message.column}
                                </span>
                              )}
                              {message.line === undefined && message.file && message.file !== result.fileName && (
                                <span className="font-mono text-xs text-s-muted mr-2">{message.file}</span>
                              )}
                              <span className="break-words">{message.message}</span>
                            </span>
                          </>
                        );
                        const tone =
                          message.severity === 'error'
                            ? 'bg-s-err/10 text-s-err'
                            : 'bg-s-warn/10 text-s-warn';
                        return (
                          <li key={`${message.severity}-${i}`}>
                            {clickable ? (
                              <button
                                type="button"
                                onClick={() => revealMessage(message)}
                                className={cn(
                                  'w-full text-left flex items-start gap-2 p-2 text-sm rounded-lg hover:ring-1 hover:ring-current active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-s-accent',
                                  tone
                                )}
                              >
                                {body}
                              </button>
                            ) : (
                              <div className={cn('flex items-start gap-2 p-2 text-sm rounded-lg', tone)}>{body}</div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {result.success && (
                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                      {deployable.map((contract) => {
                        const runtimeBytes = byteLength(contract.deployedBytecode);
                        const functions = contract.abi.filter((item) => item.type === 'function' && item.name);
                        return (
                          <div key={contract.name} className="p-3 rounded-lg border border-s-line">
                            <div className="font-medium text-sm truncate" title={contract.name}>
                              {contract.name}
                            </div>
                            <div className="font-mono text-xs text-s-muted mt-1 break-words">
                              {constructorSignature(contract)}
                            </div>
                            <div className="text-xs text-s-muted mt-1">
                              {functions.length} function{functions.length === 1 ? '' : 's'} ·{' '}
                              <span className={runtimeBytes > MAX_RUNTIME_BYTES ? 'text-s-err font-medium' : ''}>
                                {(runtimeBytes / 1024).toFixed(1)} KB runtime
                              </span>
                              {runtimeBytes > MAX_RUNTIME_BYTES && ' (over the 24 KB EIP-170 limit, so it cannot be deployed)'}
                            </div>
                          </div>
                        );
                      })}
                      {nonDeployable.length > 0 && (
                        <div className="p-3 rounded-lg border border-dashed border-s-line text-xs text-s-muted">
                          Not deployable on their own (interfaces, abstract contracts or libraries used by the code above):{' '}
                          {nonDeployable.map((contract) => contract.name).join(', ')}
                        </div>
                      )}
                    </div>
                  )}
                  {result.success && deployable.length > 0 && (
                    <p className="text-xs text-s-muted">
                      Next: press <span className="font-medium">Deploy &amp; test in IDE</span> to deploy it to the in-browser
                      EVM with five funded test accounts, or to any network through your wallet.
                    </p>
                  )}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
