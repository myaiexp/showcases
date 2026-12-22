// Tests the vendored-docs check on throwaway docs folders: hashes, tracked files, the ignore file
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { docsProblems, trackedFiles } from './vendored-docs.ts';

const IGNORE = '# a comment\n*\n!SOURCE.json\n!MANIFEST.json\n!.gitignore\n';
const META = ['MANIFEST.json', 'SOURCE.json'];
const PAGE = 'pages/lib.dev/a.md';

let docs: string;
beforeEach(() => {
  docs = mkdtempSync(join(tmpdir(), 'vendored-docs-'));
});
afterEach(() => rmSync(docs, { recursive: true, force: true }));

function put(file: string, text: string): void {
  mkdirSync(dirname(join(docs, file)), { recursive: true });
  writeFileSync(join(docs, file), text);
}
const manifestOf = (files: Record<string, string>) => ({
  files: Object.fromEntries(
    Object.entries(files).map(([file, text]) => [
      file,
      { url: 'https://lib.dev/a', sha256: createHash('sha256').update(text).digest('hex') },
    ]),
  ),
});

describe('docs that may be republished', () => {
  const check = (tracked = [...META, PAGE]) =>
    docsProblems(docs, { redistribute: true }, manifestOf({ [PAGE]: 'as fetched\n' }), tracked);

  it('pass when every file is as fetched', () => {
    put(PAGE, 'as fetched\n');
    expect(check()).toEqual([]);
  });

  it('fail on a page edited after it was fetched', () => {
    put(PAGE, 'as fetched, then edited\n');
    expect(check()).toEqual([expect.stringMatching(/^pages\/lib\.dev\/a\.md: .*sha256/)]);
  });

  it('fail on a missing page', () => {
    expect(check()).toEqual([`${PAGE}: missing`]);
  });

  it('fail on a committed file that vendor-docs did not fetch', () => {
    put(PAGE, 'as fetched\n');
    expect(check([...META, PAGE, 'pages/blog.dev/post.md'])).toEqual([
      expect.stringMatching(/^pages\/blog\.dev\/post\.md: .*not in MANIFEST/),
    ]);
  });
});

describe('docs whose licence forbids republishing', () => {
  const tracked = [...META, '.gitignore'];
  const check = (files = tracked) =>
    docsProblems(docs, { redistribute: false }, manifestOf({ [PAGE]: 'as fetched\n' }), files);

  it('pass with only the metadata tracked and the pages absent', () => {
    put('.gitignore', IGNORE);
    expect(check()).toEqual([]);
  });

  it('fail on a tracked page, even one MANIFEST lists', () => {
    put('.gitignore', IGNORE);
    expect(check([...tracked, PAGE])).toEqual([expect.stringMatching(/^pages\/lib\.dev\/a\.md: .*forbids/)]);
  });

  it.each([
    ['missing', null],
    ['empty', ''],
    ['without its * rule', '!SOURCE.json\n!MANIFEST.json\n!.gitignore\n'],
    ['re-including pages', `${IGNORE}!pages/**\n`],
  ])('fail when the ignore file is %s', (_name, text) => {
    if (text !== null) put('.gitignore', text);
    expect(check()).toEqual([expect.stringMatching(/^\.gitignore: /)]);
  });

  it('need no ignore file before anything is vendored', () => {
    expect(docsProblems(docs, { redistribute: false }, { files: {} }, META)).toEqual([]);
  });
});

it('trackedFiles sees a page forced past the ignore file, relative to the docs folder', () => {
  // GIT_* variables from a surrounding git hook would point these commands at another repo.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const git = (...args: string[]) => execFileSync('git', args, { cwd: docs, env });
  git('init', '-q');
  put('docs/.gitignore', IGNORE);
  put('docs/SOURCE.json', '{}');
  put('docs/pages/ä b.md', 'x');
  git('add', '.');
  expect(trackedFiles(join(docs, 'docs'))).toEqual(['.gitignore', 'SOURCE.json']);
  git('add', '-f', 'docs/pages');
  expect(trackedFiles(join(docs, 'docs'))).toEqual(['.gitignore', 'SOURCE.json', 'pages/ä b.md']);
});
