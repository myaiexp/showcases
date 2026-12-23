// vendorPackage swaps docs in all or nothing, pins git sources to a commit, and keeps docs that
// may not be republished out of git
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DocsManifest, DocsSource } from '../../src/types.ts';
import { docsProblems, trackedFiles } from '../../test/vendored-docs.ts';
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

type Repos = Record<string, { commit: string; files: Record<string, string> }>;

/** Fetchers whose vendorGit copies these files out of each repo, at that repo's commit. */
function clones(repos: Repos): Fetchers {
  return {
    ...site({}),
    vendorGit: (repo, _ref, _paths, dest) => {
      const found = repos[repo];
      if (!found) throw new Error(`no such repo: ${repo}`);
      for (const [file, text] of Object.entries(found.files)) {
        mkdirSync(dirname(join(dest, file)), { recursive: true });
        writeFileSync(join(dest, file), text);
      }
      return found.commit;
    },
  };
}

function vendor(sources: DocsSource[], fetchers: Fetchers, redistribute = true): Promise<unknown> {
  writeFileSync(join(pkgDir, 'docs/SOURCE.json'), JSON.stringify({ license: 'MIT', redistribute, sources }));
  return vendorPackage(pkgDir, fetchers);
}

function expectUntouched(): void {
  expect(readFileSync(join(pkgDir, 'docs/pages/old.md'), 'utf8')).toBe('old page');
  expect(readFileSync(join(pkgDir, 'docs/MANIFEST.json'), 'utf8')).toBe('{"old":true}');
  expect(readdirSync(join(pkgDir, 'docs')).sort()).toEqual(['MANIFEST.json', 'SOURCE.json', 'pages']);
  // The staging dir is gone too.
  expect(readdirSync(pkgDir)).toEqual(['docs']);
}

const readManifest = (): DocsManifest =>
  JSON.parse(readFileSync(join(pkgDir, 'docs/MANIFEST.json'), 'utf8')) as DocsManifest;

const manifestFiles = (): Record<string, string> =>
  Object.fromEntries(Object.entries(readManifest().files).map(([file, { url }]) => [file, url]));

const LIB: DocsSource = { kind: 'git', repo: 'https://g.io/o/lib.git', ref: 'v1', paths: ['docs'] };
const SITE: DocsSource = { kind: 'git', repo: 'https://g.io/o/site', ref: 'main', paths: ['guide'] };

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

  it('moves a clone into repo/, with blob URLs and the source pinned to its commit', async () => {
    await vendor([LIB], clones({ [LIB.repo]: { commit: 'c1', files: { 'README.md': 'readme', 'docs/api/a.md': 'A' } } }));
    expect(manifestFiles()).toEqual({
      'repo/README.md': 'https://g.io/o/lib/blob/c1/README.md',
      'repo/docs/api/a.md': 'https://g.io/o/lib/blob/c1/docs/api/a.md',
    });
    expect(readManifest().sources).toEqual([{ ...LIB, commit: 'c1' }]);
    expect(readFileSync(join(pkgDir, 'docs/repo/docs/api/a.md'), 'utf8')).toBe('A');
    // The clone's staging dir and the old pages are gone.
    expect(readdirSync(join(pkgDir, 'docs')).sort()).toEqual(['MANIFEST.json', 'SOURCE.json', 'repo']);
  });

  it('keeps each of two repos on its own blob URLs and commit', async () => {
    const repos: Repos = {
      [LIB.repo]: { commit: 'c1', files: { 'docs/a.md': 'A' } },
      [SITE.repo]: { commit: 'c2', files: { 'guide/b.md': 'B' } },
    };
    await vendor([LIB, SITE], clones(repos));
    expect(manifestFiles()).toEqual({
      'repo/docs/a.md': 'https://g.io/o/lib/blob/c1/docs/a.md',
      'repo/guide/b.md': 'https://g.io/o/site/blob/c2/guide/b.md',
    });
    expect(readManifest().sources).toEqual([{ ...LIB, commit: 'c1' }, { ...SITE, commit: 'c2' }]);
  });

  it('changes nothing when two repos ship the same path', async () => {
    const repos: Repos = {
      [LIB.repo]: { commit: 'c1', files: { 'README.md': 'lib' } },
      [SITE.repo]: { commit: 'c2', files: { 'README.md': 'site' } },
    };
    await expect(vendor([LIB, SITE], clones(repos))).rejects.toThrow(/https:\/\/g\.io\/o\/site .*README\.md/);
    expectUntouched();
  });

  it('keeps docs that may not be republished out of git, but not their manifest', async () => {
    const { vendorGit } = clones({ [LIB.repo]: { commit: 'c1', files: { 'docs/a.md': 'A' } } });
    const both = { ...site({ 'https://d.io/a': 'A' }), vendorGit };
    await vendor([LIB, { kind: 'pages', urls: ['https://d.io/a'] }], both, false);
    const docs = join(pkgDir, 'docs');
    expect(existsSync(join(docs, 'repo/docs/a.md'))).toBe(true);
    expect(existsSync(join(docs, 'pages/d-io/a.md'))).toBe(true);

    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
    for (const args of [['init', '--quiet'], ['add', '--all']]) execFileSync('git', args, { cwd: pkgDir, env });
    const tracked = trackedFiles(docs);
    expect(tracked).toEqual(['.gitignore', 'MANIFEST.json', 'SOURCE.json']);
    expect(docsProblems(docs, { redistribute: false }, readManifest(), tracked)).toEqual([]);
  });

  it('drops the ignore file once the docs may be republished', async () => {
    writeFileSync(join(pkgDir, 'docs/.gitignore'), '*\n');
    await vendor([{ kind: 'pages', urls: ['https://d.io/a'] }], site({ 'https://d.io/a': 'A' }));
    expect(existsSync(join(pkgDir, 'docs/.gitignore'))).toBe(false);
  });
});
