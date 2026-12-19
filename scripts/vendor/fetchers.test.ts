// vendorGit against a local repo (includes, glob includes, exclude paths), and isTextUrl
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { readdirSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { isTextUrl, tfishFailure, vendorGit } from './fetchers.ts';
import { pathspecMatcher } from './pathspec.ts';

const FILES = [
  'docs/articles/a.md',
  'docs/articles/b.md',
  'docs/articles/c.md',
  'docs/demo.md',
  'docs/notes.txt',
  'site/.vitepress/config.ts',
  'site/docs/keep.md',
  'site/docs/bloom/x.md',
  'site/docs/bloom/deep/y.md',
  'src/a.ts',
  'src/a.test.ts',
  'src/lib/b.ts',
  'src/lib/b.test.ts',
  'src/.hidden/c.test.ts',
  'src/vendor/gif.ts',
];

let root: string;
let repo: string;

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'vendor-git-test-'));
  const work = join(root, 'work');
  for (const f of FILES) {
    mkdirSync(join(work, f, '..'), { recursive: true });
    writeFileSync(join(work, f), f);
  }
  // A git hook up the chain sets GIT_DIR and friends, which would point these commands
  // at the real repo, so drop every inherited GIT_ variable.
  const inherited = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const env = { ...inherited, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  const git = (...args: string[]) => execFileSync('git', args, { cwd: work, env, stdio: 'ignore' });
  git('init', '--quiet', '--initial-branch=main');
  git('add', '.');
  git('commit', '--quiet', '-m', 'init');
  git('tag', 'v1');
  // file:// so the clone honours --filter, as a remote would.
  repo = `file://${work}`;
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

function vendored(paths: string[]): string[] {
  const dest = mkdtempSync(join(root, 'dest-'));
  vendorGit(repo, 'v1', paths, dest);
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else out.push(relative(dest, p));
    }
  };
  walk(dest);
  return out.sort();
}

describe('vendorGit', () => {
  it('copies plain files and directories', () => {
    expect(vendored(['docs/demo.md', 'site/docs'])).toEqual([
      'docs/demo.md',
      'site/docs/bloom/deep/y.md',
      'site/docs/bloom/x.md',
      'site/docs/keep.md',
    ]);
  });

  it('keeps a glob include when an unrelated exclude is present', () => {
    expect(vendored(['docs/articles/*.md', '!docs/demo.md'])).toEqual([
      'docs/articles/a.md',
      'docs/articles/b.md',
      'docs/articles/c.md',
    ]);
  });

  it('keeps a plain file under a dot directory when excludes are present', () => {
    expect(vendored(['site/.vitepress/config.ts', 'site/docs', '!site/docs/bloom'])).toEqual([
      'site/.vitepress/config.ts',
      'site/docs/keep.md',
    ]);
  });

  it('excludes with globs: ** spans directories (and none), * stays in one', () => {
    expect(vendored(['src', '!src/**/*.test.ts', '!src/vendor/**'])).toEqual(['src/a.ts', 'src/lib/b.ts']);
    expect(vendored(['docs', '!docs/*.md'])).toEqual([
      'docs/articles/a.md',
      'docs/articles/b.md',
      'docs/articles/c.md',
      'docs/notes.txt',
    ]);
  });

  it('a leading **/ exclude matches dot directories too', () => {
    expect(vendored(['src', '!**/*.test.ts'])).toEqual(['src/a.ts', 'src/lib/b.ts', 'src/vendor/gif.ts']);
  });

  it('matches what git itself lists for each glob, used as an include', () => {
    const work = join(root, 'work');
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
    const globs = [
      'docs/demo.md', 'site/docs/bloom', 'site/docs/bloom/', 'src/**/*.test.ts', '**/*.test.ts', 'src/vendor/**',
      'docs/*.md', 'docs/**', 'src/*/b.ts', 'src/?.ts', 'docs/articles/[ab].md', 'docs/articles/[!ab].md', '**/bloom',
      'site/*', 'src/**/b*',
    ];
    for (const g of globs) {
      const byGit = execFileSync('git', ['ls-files', '-z', '--', `:(glob)${g}`], { cwd: work, env, encoding: 'utf8' })
        .split('\0').filter(Boolean).sort();
      const m = pathspecMatcher(g);
      expect(FILES.filter(m).sort(), g).toEqual(byGit);
    }
  });

  it('fails when excludes leave an include with nothing', () => {
    expect(() => vendored(['docs/articles', '!docs/articles/*.md'])).toThrow(/nothing matching docs\/articles/);
  });
});

describe('isTextUrl', () => {
  it('takes raw markdown and text files, by path only', () => {
    expect(isTextUrl('https://fullcalendar.io/docs/color-palettes.md')).toBe(true);
    expect(isTextUrl('https://fullcalendar.io/docs/llms.txt')).toBe(true);
    expect(isTextUrl('https://d.io/guide/README.markdown?v=2')).toBe(true);
    expect(isTextUrl('https://d.io/docs/md')).toBe(false);
    expect(isTextUrl('https://d.io/docs/page.html?file=a.md')).toBe(false);
  });
});

describe('tfishFailure', () => {
  it('waits out the per-minute limit', () => {
    expect(tfishFailure('Error: 429 [RATE_LIMIT_EXCEEDED] too many requests, slow down')).toEqual({ kind: 'minute' });
  });

  it('gives up at once on the daily quota, naming when it resets', () => {
    const stderr =
      'Error: 429 [RATE_LIMIT_EXCEEDED] You have reached your daily free Fetch limit. It resets at 00:00 UTC.';
    expect(tfishFailure(stderr)).toEqual({ kind: 'daily', resets: '00:00 UTC' });
    expect(tfishFailure('429 RATE_LIMIT: daily quota used up')).toEqual({ kind: 'daily', resets: null });
  });

  it('leaves other failures alone', () => {
    expect(tfishFailure('Error: ENOTFOUND docs.example.com')).toEqual({ kind: 'other' });
    expect(tfishFailure('daily build notes: page not found')).toEqual({ kind: 'other' });
  });
});
