/**
 * Share links: a project's files, compressed into the URL fragment.
 *
 * The fragment never reaches the server, so a shared project is not stored
 * anywhere but in the link itself. A repository fork carries only the files
 * the user changed; the recipient's browser fetches the rest from the same
 * pinned commit. Links are versioned (`v`) so the format can change later.
 */

export const SHARE_PATH = '/import';
/** Above this many characters some chat apps and browsers cut links short. */
export const LONG_LINK_CHARS = 8_000;
const MAX_DECODED_BYTES = 2_000_000;
const MAX_FILES = 200;

export interface SharedProject {
  v: 1;
  name: string;
  kind: 'repo' | 'local';
  repoId?: string;
  files: Record<string, string>;
  openFile: string;
}

export class ShareLinkError extends Error {}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): Uint8Array {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream, limit = Infinity): Promise<Uint8Array> {
  const reader = new Blob([bytes as BlobPart]).stream().pipeThrough(stream).getReader();
  const parts: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > limit) {
      await reader.cancel();
      throw new ShareLinkError('This shared project is too large to open.');
    }
    parts.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/** The fragment payload for a project: `p=<deflate-raw, base64url JSON>`. */
export async function encodeShare(project: SharedProject): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(project));
  const packed = await pipe(json, new CompressionStream('deflate-raw'));
  return `p=${toBase64Url(packed)}`;
}

export async function shareUrl(origin: string, project: SharedProject): Promise<string> {
  return `${origin}${SHARE_PATH}#${await encodeShare(project)}`;
}

/** Check a decoded payload field by field; anything unexpected is refused. */
export function validateShared(value: unknown): SharedProject {
  if (!value || typeof value !== 'object') throw new ShareLinkError('The link does not contain a project.');
  const v = value as Record<string, unknown>;
  if (v.v !== 1) throw new ShareLinkError('This link was made by a newer version of the playground. Reload and try again.');
  if (typeof v.name !== 'string' || !v.name.trim()) throw new ShareLinkError('The shared project has no name.');
  if (v.kind !== 'repo' && v.kind !== 'local') throw new ShareLinkError('The shared project has an unknown kind.');
  if (v.kind === 'repo' && (typeof v.repoId !== 'string' || !v.repoId)) throw new ShareLinkError('The shared fork does not name its repository.');
  if (!v.files || typeof v.files !== 'object' || Array.isArray(v.files)) throw new ShareLinkError('The shared project has no files.');
  const files: Record<string, string> = {};
  const entries = Object.entries(v.files as Record<string, unknown>);
  if (entries.length > MAX_FILES) throw new ShareLinkError(`The shared project has more than ${MAX_FILES} files.`);
  for (const [path, text] of entries) {
    if (typeof text !== 'string') throw new ShareLinkError(`${path} is not a text file.`);
    if (!/^[\w@.\-/ ]{1,300}$/.test(path) || path.split('/').some((part) => part === '..' || part === '')) {
      throw new ShareLinkError(`The shared project contains an unsafe file path: ${path.slice(0, 80)}`);
    }
    files[path] = text;
  }
  if (v.kind === 'local' && entries.length === 0) throw new ShareLinkError('The shared project has no files.');
  const openFile = typeof v.openFile === 'string' ? v.openFile : '';
  return {
    v: 1,
    name: v.name.trim().slice(0, 80),
    kind: v.kind,
    repoId: v.kind === 'repo' ? (v.repoId as string) : undefined,
    files,
    openFile: openFile || Object.keys(files)[0] || '',
  };
}

/** Read a project back from a location hash (`#p=...`). */
export async function decodeShare(hash: string): Promise<SharedProject> {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const payload = params.get('p');
  if (!payload) throw new ShareLinkError('This link does not contain a shared project. Ask for the full link, including the part after #.');
  let bytes: Uint8Array;
  try {
    bytes = fromBase64Url(payload);
  } catch {
    throw new ShareLinkError('The link is damaged: part of it may have been cut off when it was copied.');
  }
  let json: string;
  try {
    json = new TextDecoder().decode(await pipe(bytes, new DecompressionStream('deflate-raw'), MAX_DECODED_BYTES));
  } catch (error) {
    if (error instanceof ShareLinkError) throw error;
    throw new ShareLinkError('The link is damaged: part of it may have been cut off when it was copied.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new ShareLinkError('The link is damaged: its project data does not parse.');
  }
  return validateShared(parsed);
}
