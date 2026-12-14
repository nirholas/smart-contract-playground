import { translate } from '../worker/translate';
import { describe, expect, it } from 'vitest';
import {
  MAX_KEYS,
  buildMessages,
  parseModelOutput,
  parseTranslateRequest,
} from '../worker/translate';

describe('parseTranslateRequest', () => {
  it('accepts a valid request and defaults the source language to English', () => {
    const result = parseTranslateRequest({ texts: { a: 'Hello' }, targetLanguage: 'es' });
    expect(result).toEqual({
      ok: true,
      value: { texts: { a: 'Hello' }, targetLanguage: 'es', sourceLanguage: 'en' },
    });
  });

  it('rejects an unsupported language', () => {
    const result = parseTranslateRequest({ texts: { a: 'Hello' }, targetLanguage: 'xx' });
    expect(result.ok).toBe(false);
  });

  it('rejects non-string values', () => {
    const result = parseTranslateRequest({ texts: { a: 1 }, targetLanguage: 'es' });
    expect(result).toEqual({ ok: false, error: 'texts.a must be a string' });
  });

  it('rejects oversized batches', () => {
    const texts = Object.fromEntries(
      Array.from({ length: MAX_KEYS + 1 }, (_, i) => [`k${i}`, 'x'])
    );
    expect(parseTranslateRequest({ texts, targetLanguage: 'es' }).ok).toBe(false);
  });
});

describe('parseModelOutput', () => {
  const texts = { greeting: 'Hello', farewell: 'Goodbye' };

  it('reads a JSON object answer', () => {
    expect(parseModelOutput({ greeting: 'Hola', farewell: 'Adiós' }, texts)).toEqual({
      greeting: 'Hola',
      farewell: 'Adiós',
    });
  });

  it('reads a fenced JSON string answer', () => {
    const raw = '```json\n{"greeting":"Hola","farewell":"Adiós"}\n```';
    expect(parseModelOutput(raw, texts)).toEqual({ greeting: 'Hola', farewell: 'Adiós' });
  });

  it('refuses an answer that drops a key', () => {
    expect(parseModelOutput({ greeting: 'Hola' }, texts)).toBeNull();
  });

  it('refuses text that is not JSON', () => {
    expect(parseModelOutput('Sorry, I cannot help', texts)).toBeNull();
  });
});

describe('buildMessages', () => {
  it('names both languages and embeds the strings', () => {
    const [, user] = buildMessages({
      texts: { a: 'Hello {name}' },
      targetLanguage: 'ja',
      sourceLanguage: 'en',
    });
    expect(user.content).toContain('from English to Japanese');
    expect(user.content).toContain('"a":"Hello {name}"');
  });
});

describe('translate rate limit', () => {
  const req = { texts: { hello: 'Hello' }, targetLanguage: 'es', sourceLanguage: 'en' };
  const kv = (stored: unknown) => ({ get: async () => stored, put: async () => undefined }) as unknown as KVNamespace;
  const ai = (calls: { n: number }) => ({ run: async () => { calls.n++; return { response: '{"hello":"Hola"}' }; } }) as unknown as Ai;

  it('answers cached translations without consulting the limiter', async () => {
    const calls = { n: 0 };
    let asked = false;
    const out = await translate({ AI: ai(calls), TRANSLATIONS: kv({ hello: 'Hola' }) }, req, async () => ((asked = true), false));
    expect(out).toEqual({ status: 200, body: { translations: { hello: 'Hola' }, cached: true } });
    expect(asked).toBe(false);
  });

  it('refuses an uncached translation over the limit before calling the model', async () => {
    const calls = { n: 0 };
    const out = await translate({ AI: ai(calls), TRANSLATIONS: kv(null) }, req, async () => false);
    expect(out.status).toBe(429);
    expect(calls.n).toBe(0);
  });

  it('calls the model when the limiter allows it', async () => {
    const calls = { n: 0 };
    const out = await translate({ AI: ai(calls), TRANSLATIONS: kv(null) }, req, async () => true);
    expect(out).toEqual({ status: 200, body: { translations: { hello: 'Hola' }, cached: false } });
    expect(calls.n).toBe(1);
  });
});
