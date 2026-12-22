// fetchPages returns every page or throws, and fetchHtml skips only pages that are really gone
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchHtml, fetchPages } from './fetchers.ts';

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const urls = Array.from({ length: 12 }, (_, i) => `https://d.io/${i}`);

/** A tfish that fails each URL the given number of times, and records its batches. */
function flakyTfish(failures: Record<string, number>) {
  const left = { ...failures };
  const batches: string[][] = [];
  const call = (batch: readonly string[]): string => {
    batches.push([...batch]);
    const failed = new Set(batch.filter((url) => (left[url] ?? 0) > 0));
    for (const url of failed) left[url] = (left[url] ?? 0) - 1;
    return JSON.stringify({
      results: batch.filter((url) => !failed.has(url)).map((url) => ({ url, text: `# ${url}` })),
      errors: [...failed].map((url) => ({ url, error: 'timeout' })),
    });
  };
  return { call, batches };
}

const reset = Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNRESET' } });

/** Stubs fetch with one outcome per call, an error or a status; the last one repeats. */
function answers(...outcomes: (Error | number)[]) {
  const fetch = vi.fn(async () => {
    const next = outcomes.length > 1 ? outcomes.shift()! : outcomes[0]!;
    if (next instanceof Error) throw next;
    return new Response('# x', { status: next });
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

/** Runs out the waits between attempts, so a test of a retry takes no real time. */
async function settled<T>(work: Promise<T>): Promise<T> {
  work.catch(() => {});
  await vi.runAllTimersAsync();
  return work;
}

describe('fetchPages', () => {
  it('stores a text page as served after a dropped connection', async () => {
    answers(reset, 200);
    const tfish = flakyTfish({});
    expect(await settled(fetchPages(['https://d.io/a.md'], tfish.call))).toEqual([{ url: 'https://d.io/a.md', markdown: '# x' }]);
    expect(tfish.batches).toEqual([]);
  });

  it('falls back to tfish for a text page whose connection never holds', async () => {
    const fetch = answers(reset);
    const tfish = flakyTfish({});
    const pages = await settled(fetchPages(['https://d.io/a.md'], tfish.call));
    expect(pages).toEqual([{ url: 'https://d.io/a.md', markdown: '# https://d.io/a.md' }]);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('returns every page, 10 per tfish call', async () => {
    const tfish = flakyTfish({});
    expect((await fetchPages(urls, tfish.call)).map((p) => p.url)).toEqual(urls);
    expect(tfish.batches.map((b) => b.length)).toEqual([10, 2]);
  });

  it('asks once more for only the pages that failed', async () => {
    const tfish = flakyTfish({ 'https://d.io/3': 1, 'https://d.io/11': 1 });
    const pages = await fetchPages(urls, tfish.call);
    expect(pages.map((p) => p.url).sort()).toEqual([...urls].sort());
    expect(tfish.batches[2]).toEqual(['https://d.io/3', 'https://d.io/11']);
  });

  it('throws naming every page still missing and why', async () => {
    const tfish = flakyTfish({ 'https://d.io/3': 9, 'https://d.io/11': 9 });
    await expect(fetchPages(urls, tfish.call)).rejects.toThrow(/2 of 12 pages.*\/3: timeout.*\/11: timeout/s);
    expect(tfish.batches).toHaveLength(3);
  });

  it('throws for a page tfish leaves out without reporting an error', async () => {
    const silent = (): string => JSON.stringify({ results: [] });
    await expect(fetchPages(['https://d.io/a'], silent)).rejects.toThrow('https://d.io/a');
  });
});

describe('fetchHtml', () => {
  const serve = (status: number) => vi.stubGlobal('fetch', async () => new Response('<p>x</p>', { status }));

  it('skips a page that is gone or not public', async () => {
    for (const status of [401, 403, 404, 410]) {
      serve(status);
      expect(await fetchHtml('https://d.io/a'), String(status)).toBeNull();
    }
  });

  it('retries a dropped connection and a 5xx, then returns the page', async () => {
    const fetch = answers(reset, 503, 200);
    expect((await settled(fetchHtml('https://d.io/a')))?.html).toBe('# x');
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('throws naming the page when the connection never holds, instead of calling it a dead link', async () => {
    const fetch = answers(reset);
    await expect(settled(fetchHtml('https://d.io/a'))).rejects.toThrow('https://d.io/a: fetch failed (ECONNRESET)');
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('asks for a dead link only once', async () => {
    const fetch = answers(404);
    expect(await settled(fetchHtml('https://d.io/a'))).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('gives up on a server that accepts the request and never answers', async () => {
    const signals: AbortSignal[] = [];
    vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
      if (!init?.signal) throw new Error('no signal: this request would hang');
      signals.push(init.signal);
      throw new DOMException('The operation was aborted due to timeout', 'TimeoutError');
    });
    await expect(settled(fetchHtml('https://d.io/a'))).rejects.toThrow(/https:\/\/d\.io\/a: .*timeout/);
    expect(new Set(signals).size, 'a fresh timeout per attempt').toBe(3);
  });

  it('retries when the connection drops while the body is read', async () => {
    let calls = 0;
    vi.stubGlobal('fetch', async () => {
      if (++calls > 1) return new Response('<p>x</p>');
      return new Response(new ReadableStream({ start: (c) => c.error(new TypeError('terminated')) }));
    });
    expect((await settled(fetchHtml('https://d.io/a')))?.html).toBe('<p>x</p>');
  });

  it('throws on a temporary failure, which would drop the page and all it links to', async () => {
    for (const status of [408, 425, 429, 500, 503]) {
      serve(status);
      await expect(settled(fetchHtml('https://d.io/a')), String(status)).rejects.toThrow(`https://d.io/a: HTTP ${status}`);
    }
  });
});
