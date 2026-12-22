// fetchPages returns every page or throws, and fetchHtml skips only pages that are really gone
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchHtml, fetchPages } from './fetchers.ts';

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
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

describe('fetchPages', () => {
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

  it('throws on a temporary failure, which would drop the page and all it links to', async () => {
    for (const status of [408, 425, 429, 500, 503]) {
      serve(status);
      await expect(fetchHtml('https://d.io/a'), String(status)).rejects.toThrow(`https://d.io/a: HTTP ${status}`);
    }
  });
});
