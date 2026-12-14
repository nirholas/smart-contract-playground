// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { inflateRawSync } from 'node:zlib';
import { crc32, createZip, safeZipPath } from '../src/studio/lib/zip';
import { decodeShare, encodeShare, ShareLinkError, validateShared, type SharedProject } from '../src/studio/lib/shareLink';
import { exportEntries, foundryToml, standardJsonInput } from '../src/studio/lib/exportProject';
import { sourcesOutputSelection, type CompiledContract } from '../src/services/solidityCompiler';
import { functionRows, storageRows } from '../src/studio/workspace/ArtifactsView';
import { fuzzyScore } from '../src/studio/CommandPalette';
import type { BuildInput } from '../src/studio/lib/buildProject';

/** Read every entry of a ZIP back through its central directory. */
function readZip(buf: Uint8Array): Record<string, string> {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = buf.length - 22;
  while (eocd >= 0 && view.getUint32(eocd, true) !== 0x06054b50) eocd--;
  expect(eocd).toBeGreaterThanOrEqual(0);
  const count = view.getUint16(eocd + 10, true);
  let at = view.getUint32(eocd + 16, true);
  const out: Record<string, string> = {};
  for (let i = 0; i < count; i++) {
    expect(view.getUint32(at, true)).toBe(0x02014b50);
    const method = view.getUint16(at + 10, true);
    const crc = view.getUint32(at + 16, true);
    const compressed = view.getUint32(at + 20, true);
    const size = view.getUint32(at + 24, true);
    const nameLen = view.getUint16(at + 28, true);
    const extraLen = view.getUint16(at + 30, true);
    const commentLen = view.getUint16(at + 32, true);
    const local = view.getUint32(at + 42, true);
    const name = new TextDecoder().decode(buf.subarray(at + 46, at + 46 + nameLen));
    expect(view.getUint32(local, true)).toBe(0x04034b50);
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    const body = buf.subarray(start, start + compressed);
    const raw = method === 8 ? new Uint8Array(inflateRawSync(body)) : body;
    expect(raw.length).toBe(size);
    expect(crc32(raw)).toBe(crc);
    out[name] = new TextDecoder().decode(raw);
    at += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

describe('zip writer', () => {
  it('computes the standard CRC-32', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array())).toBe(0);
  });

  it('round-trips stored and deflated entries with UTF-8 names', async () => {
    const big = 'contract A { uint256 x; }\n'.repeat(200);
    const blob = await createZip([
      { path: 'p/src/A.sol', content: big },
      { path: 'p/tiny.txt', content: 'hi' },
      { path: 'p/ünïcode.md', content: '# héllo' },
      { path: 'p/src/A.sol', content: 'duplicate is dropped' },
    ]);
    const files = readZip(new Uint8Array(await blob.arrayBuffer()));
    expect(Object.keys(files)).toEqual(['p/src/A.sol', 'p/tiny.txt', 'p/ünïcode.md']);
    expect(files['p/src/A.sol']).toBe(big);
    expect(files['p/tiny.txt']).toBe('hi');
    expect(files['p/ünïcode.md']).toBe('# héllo');
    expect(blob.size).toBeLessThan(big.length);
  });

  it('strips traversal and absolute prefixes from entry paths', () => {
    expect(safeZipPath('/etc/../../passwd')).toBe('etc/passwd');
    expect(safeZipPath('a\\b\\..\\c.sol')).toBe('a/b/c.sol');
    expect(safeZipPath('./x//y')).toBe('x/y');
  });
});

describe('share links', () => {
  const project: SharedProject = {
    v: 1,
    name: 'My Vault',
    kind: 'local',
    files: { 'src/Vault.sol': '// SPDX-License-Identifier: MIT\npragma solidity ^0.8.24;\ncontract Vault {}\n', 'README.md': 'émoji ✓' },
    openFile: 'src/Vault.sol',
  };

  it('round-trips a project through the fragment', async () => {
    const hash = `#${await encodeShare(project)}`;
    expect(hash).toMatch(/^#p=[A-Za-z0-9_-]+$/);
    expect(await decodeShare(hash)).toEqual(project);
  });

  it('refuses a missing, truncated or tampered payload with a readable error', async () => {
    await expect(decodeShare('#')).rejects.toBeInstanceOf(ShareLinkError);
    const hash = await encodeShare(project);
    await expect(decodeShare(`#${hash.slice(0, hash.length - 12)}`)).rejects.toBeInstanceOf(ShareLinkError);
    await expect(decodeShare('#p=!!!notbase64')).rejects.toBeInstanceOf(ShareLinkError);
  });

  it('validates every field', () => {
    expect(() => validateShared({ ...project, v: 2 })).toThrow(/newer version/);
    expect(() => validateShared({ ...project, kind: 'repo' })).toThrow(/repository/);
    expect(() => validateShared({ ...project, files: { '../x.sol': 'a' } })).toThrow(/unsafe/);
    expect(() => validateShared({ ...project, files: { 'a.sol': 5 } })).toThrow(/not a text file/);
    expect(() => validateShared({ ...project, files: {} })).toThrow(/no files/);
    expect(validateShared({ ...project, kind: 'repo', repoId: 'x', files: {} }).files).toEqual({});
    expect(validateShared({ ...project, name: '  n  ', openFile: 7 }).openFile).toBe('src/Vault.sol');
  });
});

const contract: CompiledContract = {
  name: 'Vault',
  source: 'src/Vault.sol',
  abi: [
    { type: 'function', name: 'deposit', inputs: [], outputs: [], stateMutability: 'payable' },
    { type: 'function', name: 'swap', inputs: [{ name: 'k', type: 'tuple', components: [{ name: 'a', type: 'address' }, { name: 'b', type: 'uint24' }] }], outputs: [], stateMutability: 'nonpayable' },
  ] as CompiledContract['abi'],
  bytecode: '0x6080',
  deployedBytecode: '0x60',
  methodIdentifiers: { 'deposit()': 'd0e30db0', 'swap((address,uint24))': '12345678' },
  gasEstimates: { creation: { codeDepositCost: '1', executionCost: '2', totalCost: '3' }, external: { 'deposit()': '24000', 'swap((address,uint24))': 'infinite' } },
  storageLayout: {
    storage: [
      { label: 'owner', slot: '0', offset: 0, type: 't_address', contract: 'src/Vault.sol:Vault' },
      { label: 'paused', slot: '0', offset: 20, type: 't_bool', contract: 'src/Base.sol:Base' },
    ],
    types: { t_address: { label: 'address', numberOfBytes: '20' }, t_bool: { label: 'bool', numberOfBytes: '1' } },
  },
};

describe('artifacts', () => {
  it('lists functions with selectors, gas and mutability, tuples canonicalized', () => {
    expect(functionRows(contract)).toEqual([
      { signature: 'deposit()', selector: '0xd0e30db0', gas: '24000', mutability: 'payable' },
      { signature: 'swap((address,uint24))', selector: '0x12345678', gas: 'infinite', mutability: 'nonpayable' },
    ]);
  });

  it('reads storage slots with type labels and the declaring contract', () => {
    expect(storageRows(contract.storageLayout)).toEqual([
      { slot: '0', offset: 0, label: 'owner', type: 'address', bytes: 20, contract: 'Vault' },
      { slot: '0', offset: 20, label: 'paused', type: 'bool', bytes: 1, contract: 'Base' },
    ]);
    expect(storageRows(undefined)).toEqual([]);
  });

  it('asks solc for artifacts of the targets only', () => {
    expect(Object.keys(sourcesOutputSelection(['src/A.sol']))).toEqual(['src/A.sol']);
    expect(sourcesOutputSelection(['src/A.sol'])['src/A.sol']['*']).toContain('storageLayout');
    expect(Object.keys(sourcesOutputSelection())).toEqual(['*']);
  });
});

describe('project export', () => {
  const input: BuildInput = {
    sources: { 'src/Vault.sol': { content: 'contract Vault {}' }, 'lib/forge-std/src/Test.sol': { content: '// test' } },
    version: '0.8.26+commit.8a97fa7a',
    optimize: true,
    runs: 1000,
    viaIR: true,
    evmVersion: 'cancun',
    remappings: ['forge-std/=lib/forge-std/src/'],
  };

  it('writes foundry.toml with the build settings', () => {
    const toml = foundryToml(input);
    expect(toml).toContain('solc_version = "0.8.26"');
    expect(toml).toContain('optimizer_runs = 1000');
    expect(toml).toContain('via_ir = true');
    expect(toml).toContain('evm_version = "cancun"');
    expect(toml).toContain('"forge-std/=lib/forge-std/src/"');
  });

  it('writes a standard-JSON input solc accepts', () => {
    const json = standardJsonInput(input);
    expect(json.language).toBe('Solidity');
    expect(json.sources).toBe(input.sources);
    expect(json.settings).toMatchObject({ optimizer: { enabled: true, runs: 1000 }, viaIR: true, evmVersion: 'cancun' });
  });

  it('lays out sources, config, artifacts and a readme under one folder', () => {
    const paths = exportEntries('My Vault!', input, { success: true, contracts: [contract, { ...contract }], errors: [], warnings: [], compilerVersion: input.version }).map((e) => e.path);
    expect(paths).toEqual([
      'my-vault/src/Vault.sol',
      'my-vault/lib/forge-std/src/Test.sol',
      'my-vault/foundry.toml',
      'my-vault/standard-input.json',
      'my-vault/out/Vault.json',
      'my-vault/out/Vault.2.json',
      'my-vault/README.md',
    ]);
  });
});

describe('command palette matching', () => {
  it('matches letters in order and ranks tight matches first', () => {
    expect(fuzzyScore('xyz', 'Contracts')).toBeNull();
    const exact = fuzzyScore('set', 'Settings')!;
    const scattered = fuzzyScore('set', 'Simple escrow token')!;
    expect(exact).toBeGreaterThan(scattered);
    expect(fuzzyScore('', 'anything')).toBe(0);
    expect(fuzzyScore('v4 hook', 'Uniswap v4 hook template')).not.toBeNull();
  });
});
