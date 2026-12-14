/**
 * Build artifacts of one contract: its external functions with selectors and
 * solc's gas estimates, its storage layout slot by slot, the ABI and the
 * bytecode, each with copy and download.
 */

import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { CompiledContract, StorageLayout } from '../../services/solidityCompiler';
import { cn } from '../../utils/helpers';
import { downloadBlob } from '../lib/zip';
import { Button, Segmented } from '../ui';

type Tab = 'functions' | 'storage' | 'abi' | 'bytecode';

export function useCopy(): [string | null, (key: string, text: string) => void] {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text).then(
      () => {
        setCopied(key);
        window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1400);
      },
      () => setCopied(null)
    );
  };
  return [copied, copy];
}

function CopyButton({ id, text, copied, onCopy, label }: { id: string; text: string; copied: string | null; onCopy: (id: string, text: string) => void; label: string }) {
  const done = copied === id;
  return (
    <Button size="sm" variant="ghost" onClick={() => onCopy(id, text)} aria-label={label}>
      {done ? <Check className="h-3.5 w-3.5 text-s-ok" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? 'Copied' : 'Copy'}
    </Button>
  );
}

function gasLabel(cost: string | undefined): string {
  if (cost === undefined) return '';
  if (cost === 'infinite') return 'unbounded';
  const n = Number(cost);
  return Number.isFinite(n) ? n.toLocaleString() : cost;
}

export interface FunctionRow {
  signature: string;
  selector: string;
  gas?: string;
  mutability?: string;
}

/** Functions by selector, sorted by signature, with mutability from the ABI. */
export function functionRows(contract: CompiledContract): FunctionRow[] {
  const ids = contract.methodIdentifiers ?? {};
  const mutability = new Map<string, string>();
  for (const item of contract.abi) {
    if (item.type !== 'function' || !item.name) continue;
    const sig = `${item.name}(${(item.inputs ?? []).map((i) => canonicalType(i)).join(',')})`;
    mutability.set(sig, item.stateMutability ?? '');
  }
  return Object.entries(ids)
    .map(([signature, selector]) => ({
      signature,
      selector: `0x${selector}`,
      gas: contract.gasEstimates?.external?.[signature],
      mutability: mutability.get(signature),
    }))
    .sort((a, b) => a.signature.localeCompare(b.signature));
}

interface AbiParam {
  type: string;
  components?: AbiParam[];
}

function canonicalType(param: AbiParam): string {
  if (param.type.startsWith('tuple')) {
    return `(${(param.components ?? []).map(canonicalType).join(',')})${param.type.slice(5)}`;
  }
  return param.type;
}

export interface StorageRow {
  slot: string;
  offset: number;
  label: string;
  type: string;
  bytes: number;
  contract: string;
}

export function storageRows(layout: StorageLayout | undefined): StorageRow[] {
  if (!layout) return [];
  return layout.storage.map((s) => ({
    slot: s.slot,
    offset: s.offset,
    label: s.label,
    type: layout.types?.[s.type]?.label ?? s.type,
    bytes: Number(layout.types?.[s.type]?.numberOfBytes ?? 0),
    contract: (s.contract ?? '').split(':').pop() ?? '',
  }));
}

/** A 32-byte slot drawn as a bar, with this variable's bytes filled. */
function SlotBar({ offset, bytes }: { offset: number; bytes: number }) {
  const width = Math.min(32, Math.max(1, bytes));
  return (
    <span className="relative block h-2 w-24 overflow-hidden rounded-sm bg-s-raised" title={`bytes ${offset}–${offset + width - 1} of the slot`}>
      {/* Storage packs from the right (low-order bytes) of a slot. */}
      <span className="absolute inset-y-0 rounded-sm bg-s-accent/70" style={{ right: `${(offset / 32) * 100}%`, width: `${(width / 32) * 100}%` }} />
    </span>
  );
}

export function ArtifactsView({ contract, compilerVersion }: { contract: CompiledContract; compilerVersion: string }) {
  const [tab, setTab] = useState<Tab>('functions');
  const [copied, copy] = useCopy();
  const fns = useMemo(() => functionRows(contract), [contract]);
  const storage = useMemo(() => storageRows(contract.storageLayout), [contract]);
  const abiText = useMemo(() => JSON.stringify(contract.abi, null, 2), [contract]);
  const deployable = contract.bytecode.replace(/^0x/, '').length > 0;

  const download = () => {
    const artifact = {
      contractName: contract.name,
      sourceName: contract.source ?? null,
      compiler: { version: compilerVersion },
      abi: contract.abi,
      bytecode: contract.bytecode || '0x',
      deployedBytecode: contract.deployedBytecode || '0x',
      methodIdentifiers: contract.methodIdentifiers ?? {},
      storageLayout: contract.storageLayout ?? null,
    };
    downloadBlob(new Blob([JSON.stringify(artifact, null, 2)], { type: 'application/json' }), `${contract.name}.json`);
  };

  return (
    <div className="border-t border-s-line bg-s-sunken/40 px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented<Tab>
          label={`${contract.name} artifacts`}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'functions', label: `Functions ${fns.length}` },
            { value: 'storage', label: `Storage ${storage.length}` },
            { value: 'abi', label: 'ABI' },
            { value: 'bytecode', label: 'Bytecode' },
          ]}
        />
        <Button size="sm" variant="ghost" onClick={download}>
          <Download className="h-3.5 w-3.5" />
          {contract.name}.json
        </Button>
      </div>

      <div className="mt-3">
        {tab === 'functions' &&
          (fns.length === 0 ? (
            <p className="py-3 text-[13px] text-s-muted">No external or public functions.</p>
          ) : (
            <div className="studio-scroll max-h-80 overflow-auto rounded-lg border border-s-line bg-s-panel">
              <table className="w-full text-left text-[12.5px]">
                <thead className="sticky top-0 bg-s-raised text-[11.5px] text-s-faint">
                  <tr>
                    <th className="px-3 py-1.5 font-medium">Selector</th>
                    <th className="px-3 py-1.5 font-medium">Signature</th>
                    <th className="hidden px-3 py-1.5 text-right font-medium sm:table-cell" title="solc's static estimate; real cost depends on state and inputs">
                      Gas estimate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-s-line">
                  {fns.map((f) => (
                    <tr key={f.signature} className="group">
                      <td className="px-3 py-1.5">
                        <button
                          type="button"
                          onClick={() => copy(f.selector, f.selector)}
                          className="rounded font-mono text-s-accent hover:underline"
                          title="Copy selector"
                        >
                          {copied === f.selector ? 'copied' : f.selector}
                        </button>
                      </td>
                      <td className="max-w-0 truncate px-3 py-1.5 font-mono text-s-text" title={f.signature}>
                        {f.signature}
                        {f.mutability && f.mutability !== 'nonpayable' && <span className="ml-2 text-[11px] text-s-faint">{f.mutability}</span>}
                      </td>
                      <td className="hidden whitespace-nowrap px-3 py-1.5 text-right font-mono text-s-muted sm:table-cell">{gasLabel(f.gas)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}

        {tab === 'storage' &&
          (storage.length === 0 ? (
            <p className="py-3 text-[13px] text-s-muted">
              {contract.storageLayout ? 'This contract declares no storage variables.' : 'Build again to see the storage layout.'}
            </p>
          ) : (
            <div className="studio-scroll max-h-80 overflow-auto rounded-lg border border-s-line bg-s-panel">
              <table className="w-full text-left text-[12.5px]">
                <thead className="sticky top-0 bg-s-raised text-[11.5px] text-s-faint">
                  <tr>
                    <th className="px-3 py-1.5 font-medium">Slot</th>
                    <th className="px-3 py-1.5 font-medium">Variable</th>
                    <th className="hidden px-3 py-1.5 font-medium md:table-cell">Type</th>
                    <th className="hidden px-3 py-1.5 font-medium sm:table-cell">Packing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-s-line">
                  {storage.map((s, i) => {
                    const sharesSlot = i > 0 && storage[i - 1].slot === s.slot;
                    return (
                      <tr key={`${s.slot}:${s.offset}:${s.label}`}>
                        <td className={cn('px-3 py-1.5 font-mono', sharesSlot ? 'text-s-faint' : 'text-s-text')}>{s.slot}</td>
                        <td className="px-3 py-1.5 font-mono text-s-text">
                          {s.label}
                          {s.contract && s.contract !== contract.name && <span className="ml-2 text-[11px] text-s-faint">from {s.contract}</span>}
                        </td>
                        <td className="hidden max-w-[220px] truncate px-3 py-1.5 font-mono text-s-muted md:table-cell" title={s.type}>
                          {s.type}
                        </td>
                        <td className="hidden px-3 py-1.5 sm:table-cell">
                          <span className="flex items-center gap-2">
                            <SlotBar offset={s.offset} bytes={s.bytes} />
                            <span className="font-mono text-[11px] text-s-faint">{s.bytes >= 32 ? `${s.bytes} B` : `${s.bytes} B @ ${s.offset}`}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}

        {tab === 'abi' && (
          <div className="rounded-lg border border-s-line bg-s-panel">
            <div className="flex items-center justify-between border-b border-s-line px-3 py-1">
              <span className="text-[11.5px] text-s-faint">{contract.abi.length} entries</span>
              <CopyButton id="abi" text={JSON.stringify(contract.abi)} copied={copied} onCopy={copy} label="Copy ABI" />
            </div>
            <pre className="studio-scroll max-h-80 overflow-auto px-3 py-2 font-mono text-[11.5px] leading-relaxed text-s-muted">{abiText}</pre>
          </div>
        )}

        {tab === 'bytecode' &&
          (!deployable ? (
            <p className="py-3 text-[13px] text-s-muted">Abstract contracts and interfaces have no bytecode.</p>
          ) : (
            <div className="space-y-2">
              {(
                [
                  ['creation', 'Creation code (constructor + runtime)', contract.bytecode],
                  ['runtime', 'Runtime code (what lives on chain)', contract.deployedBytecode],
                ] as const
              ).map(([id, label, hex]) => (
                <div key={id} className="rounded-lg border border-s-line bg-s-panel">
                  <div className="flex items-center justify-between border-b border-s-line px-3 py-1">
                    <span className="text-[11.5px] text-s-faint">
                      {label} · {(hex.replace(/^0x/, '').length / 2).toLocaleString()} B
                    </span>
                    <CopyButton id={id} text={hex} copied={copied} onCopy={copy} label={`Copy ${id} bytecode`} />
                  </div>
                  <p className="studio-scroll max-h-28 overflow-auto break-all px-3 py-2 font-mono text-[11px] leading-relaxed text-s-muted">{hex}</p>
                </div>
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
