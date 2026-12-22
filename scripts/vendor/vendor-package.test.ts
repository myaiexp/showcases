// vendorPackage swaps docs in all or nothing: a lost page or a name collision changes nothing
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DocsManifest, DocsSource } from '../../src/types.ts';
import { fetchPages } from './fetchers.ts';
import { vendorPackage, type Fetchers } from './vendor-package.ts';

let pkgDir: string;

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  pkgDir = mkdtempSync(join(tmpdir(), 'vendor-package-test-'));
  mkdirSync(join(pkgDir, 'docs/pages'), { recursive: true });
  writeFileSync(join(pkgDir, 'docs/pages/old.md'), 'old page');
  writeFileSync(join(pkgDir, 'docs/MANIFEST.json'), '{"old":true}');
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(pkgDir, { recursive: true, force: true });
});

/** Fetchers over an in-memory site; a URL it does not have is one tfish reports as failed. */
function site(markdown: Record<string, string>, html: Record<string, string> = {}): Fetchers {
  const callTfish = (batch: readonly string[]): string =>
    JSON.stringify({
      results: batch.filter((url) => url in markdown).map((url) => ({ url, text: markdown[url] })),
      errors: batch.filter((url) => !(url in markdown)).map((url) => ({ url, error: 'timeout' })),
    });
  return {
    vendorGit: () => {
      throw new Error('no git source in this test');
    },
    fetchPages: (urls) => fetchPages(urls, callTfish),
    fetchHtml: async (url) => (url in html ? { url, html: html[url] ?? '' } : null),
  };
}

function vendor(sources: DocsSource[], fetchers: Fetchers): Promise<unknown> {
  writeFileSync(join(pkgDir, 'docs/SOURCE.json'), JSON.stringify({ license: 'MIT', redistribute: true, sources }));
  return vendorPackage(pkgDir, fetchers);
}

function expectUntouched(): void {
  expect(readFileSync(join(pkgDir, 'docs/pages/old.md'), 'utf8')).toBe('old page');
  expect(readFileSync(join(pkgDir, 'docs/MANIFEST.json'), 'utf8')).toBe('{"old":true}');
  expect(readdirSync(join(pkgDir, 'docs')).sort()).toEqual(['MANIFEST.json', 'SOURCE.json', 'pages']);
  // The staging dir is gone too.
  expect(readdirSync(pkgDir)).toEqual(['docs']);
}

const manifestFiles = (): Record<string, string> => {
  const manifest = JSON.parse(readFileSync(join(pkgDir, 'docs/MANIFEST.json'), 'utf8')) as DocsManifest;
  return Object.fromEntries(Object.entries(manifest.files).map(([file, { url }]) => [file, url]));
};

describe('vendorPackage', () => {
  it('replaces the old docs when every page arrived', async () => {
    await vendor([{ kind: 'pages', urls: ['https://d.io/a', 'https://d.io/b'] }], site({ 'https://d.io/a': 'A', 'https://d.io/b': 'B' }));
    expect(manifestFiles()).toEqual({ 'pages/d-io/a.md': 'https://d.io/a', 'pages/d-io/b.md': 'https://d.io/b' });
    expect(readFileSync(join(pkgDir, 'docs/pages/d-io/a.md'), 'utf8')).toBe('<!-- source: https://d.io/a -->\n\nA\n');
    expect(existsSync(join(pkgDir, 'docs/pages/old.md'))).toBe(false);
  });

  it('changes nothing when one listed page fails', async () => {
    const run = vendor([{ kind: 'pages', urls: ['https://d.io/a', 'https://d.io/b'] }], site({ 'https://d.io/a': 'A' }));
    await expect(run).rejects.toThrow('https://d.io/b');
    expectUntouched();
  });

  it('changes nothing when a crawled page loads but its content fails', async () => {
    const html = { 'https://d.io/docs/': '<a href="a">a</a>', 'https://d.io/docs/a': '' };
    const crawl: DocsSource = { kind: 'crawl', start: 'https://d.io/docs/', prefix: 'https://d.io/docs/', max: 10 };
    await expect(vendor([crawl], site({ 'https://d.io/docs/': 'home' }, html))).rejects.toThrow('https://d.io/docs/a');
    expectUntouched();
  });

  it('changes nothing when a crawl finds no pages', async () => {
    const crawl: DocsSource = { kind: 'crawl', start: 'https://d.io/docs/', prefix: 'https://d.io/docs/', max: 10 };
    await expect(vendor([crawl], site({}))).rejects.toThrow('https://d.io/docs/');
    expectUntouched();
  });

  it('changes nothing when two different pages map to one file, in one source or two', async () => {
    const pages = site({ 'https://d.io/Foo': 'one', 'https://d.io/Foo.html': 'two' });
    const both = /https:\/\/d\.io\/Foo\.html.*https:\/\/d\.io\/Foo\b.*pages\/d-io\/Foo\.md/;
    await expect(vendor([{ kind: 'pages', urls: ['https://d.io/Foo', 'https://d.io/Foo.html'] }], pages)).rejects.toThrow(both);
    expectUntouched();
    const split: DocsSource[] = [
      { kind: 'pages', urls: ['https://d.io/Foo'] },
      { kind: 'pages', urls: ['https://d.io/Foo.html'] },
    ];
    await expect(vendor(split, pages)).rejects.toThrow(both);
    expectUntouched();
  });

  it('keeps the first URL when two spellings serve the same page', async () => {
    const pages = site({ 'https://d.io/foo': 'same', 'https://d.io/foo/': 'same' });
    await vendor([{ kind: 'pages', urls: ['https://d.io/foo', 'https://d.io/foo/'] }], pages);
    expect(manifestFiles()).toEqual({ 'pages/d-io/foo.md': 'https://d.io/foo' });
  });
});
