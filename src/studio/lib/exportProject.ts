/**
 * Export a finished build as a Foundry project: every source solc saw, a
 * foundry.toml with the same compiler settings, the standard-JSON input
 * (what block explorers take for verification) and one artifact per
 * contract under out/.
 */

import type { CompileOutput, CompiledContract } from '../../services/solidityCompiler';
import type { BuildInput } from './buildProject';
import { createZip, safeZipPath, type ZipEntry } from './zip';

export function standardJsonInput(input: BuildInput) {
  const settings: Record<string, unknown> = {
    optimizer: { enabled: input.optimize, runs: input.runs },
    remappings: input.remappings,
    outputSelection: { '*': { '*': ['abi', 'evm.bytecode', 'evm.deployedBytecode', 'evm.methodIdentifiers', 'metadata'] } },
  };
  if (input.viaIR) settings.viaIR = true;
  if (input.evmVersion) settings.evmVersion = input.evmVersion;
  return { language: 'Solidity', sources: input.sources, settings };
}

function tomlString(value: string): string {
  return JSON.stringify(value);
}

export function foundryToml(input: BuildInput): string {
  const lines = [
    '# Written by Smart Contract Playground from the build that produced out/.',
    '[profile.default]',
    "src = 'src'",
    "out = 'out'",
    "libs = ['lib']",
    `solc_version = ${tomlString(input.version.split('+')[0])}`,
    `optimizer = ${input.optimize}`,
    `optimizer_runs = ${input.runs}`,
    `via_ir = ${input.viaIR}`,
  ];
  if (input.evmVersion) lines.push(`evm_version = ${tomlString(input.evmVersion)}`);
  if (input.remappings.length) {
    lines.push('remappings = [');
    for (const r of input.remappings) lines.push(`  ${tomlString(r)},`);
    lines.push(']');
  }
  return lines.join('\n') + '\n';
}

export function contractArtifact(contract: CompiledContract, compilerVersion: string) {
  return {
    contractName: contract.name,
    sourceName: contract.source ?? null,
    compiler: { version: compilerVersion },
    abi: contract.abi,
    bytecode: { object: contract.bytecode || '0x' },
    deployedBytecode: { object: contract.deployedBytecode || '0x' },
    methodIdentifiers: contract.methodIdentifiers ?? {},
    storageLayout: contract.storageLayout ?? null,
    gasEstimates: contract.gasEstimates ?? null,
  };
}

function readme(title: string, input: BuildInput, output: CompileOutput): string {
  const names = output.contracts.map((c) => `- \`${c.name}\` (${c.source ?? 'unknown source'})`).join('\n');
  return `# ${title}

Exported from Smart Contract Playground on ${new Date().toISOString().slice(0, 10)}.

Built with solc ${input.version}${input.viaIR ? ' via IR' : ''}, optimizer ${input.optimize ? `on (${input.runs} runs)` : 'off'}${
    input.evmVersion ? `, EVM ${input.evmVersion}` : ''
  }.

## Contracts

${names || '- none'}

## Layout

- Sources keep the unit names solc compiled them under, so the remappings in \`foundry.toml\` resolve them as they did in the browser.
- \`standard-input.json\` is the exact standard-JSON input. Block explorers accept it for "Solidity (Standard-Json-Input)" verification.
- \`out/<Contract>.json\` holds the ABI, bytecode, selectors, storage layout and gas estimates of each contract.

## Build again

\`\`\`sh
forge build
# or, with solc alone:
solc --standard-json < standard-input.json > output.json
\`\`\`
`;
}

export function exportEntries(title: string, input: BuildInput, output: CompileOutput): ZipEntry[] {
  const root = safeZipPath(title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) || 'project';
  const entries: ZipEntry[] = [];
  for (const [unit, { content }] of Object.entries(input.sources)) entries.push({ path: `${root}/${unit}`, content });
  entries.push({ path: `${root}/foundry.toml`, content: foundryToml(input) });
  entries.push({ path: `${root}/standard-input.json`, content: JSON.stringify(standardJsonInput(input), null, 2) });
  const used = new Set<string>();
  for (const c of output.contracts) {
    let name = c.name;
    for (let i = 2; used.has(name); i++) name = `${c.name}.${i}`;
    used.add(name);
    entries.push({ path: `${root}/out/${name}.json`, content: JSON.stringify(contractArtifact(c, input.version), null, 2) });
  }
  entries.push({ path: `${root}/README.md`, content: readme(title, input, output) });
  return entries;
}

export async function exportZip(title: string, input: BuildInput, output: CompileOutput): Promise<{ blob: Blob; filename: string }> {
  const blob = await createZip(exportEntries(title, input, output));
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project';
  return { blob, filename: `${base}.zip` };
}
