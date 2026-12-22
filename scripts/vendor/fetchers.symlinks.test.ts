// vendorGit against a hostile repo: links out of the clone are never copied, links inside it are
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { vendorGit } from './fetchers.ts';

const SECRET = 'local secret';

let root: string;
let repo: string;

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'vendor-links-test-'));
  const outside = join(root, 'outside');
  mkdirSync(outside);
  writeFileSync(join(outside, 'secret.md'), SECRET);

  const work = join(root, 'work');
  for (const dir of ['abs', 'climb', 'dir', 'git', 'inside/real', 'dangling']) mkdirSync(join(work, dir), { recursive: true });
  for (const dir of ['abs', 'climb', 'dir', 'git', 'inside/real', 'dangling']) writeFileSync(join(work, dir, 'page.md'), 'page');
  symlinkSync(join(outside, 'secret.md'), join(work, 'abs/leak.md'));
  // The clone is a sibling of `root` in the temp dir, so two levels up from climb/ reaches it.
  symlinkSync(`../../${basename(root)}/outside/secret.md`, join(work, 'climb/leak.md'));
  symlinkSync(outside, join(work, 'dir/leak'));
  symlinkSync('../.git/config', join(work, 'git/leak.md'));
  symlinkSync('real/page.md', join(work, 'inside/alias.md'));
  symlinkSync('real', join(work, 'inside/alias'));
  symlinkSync('no-such-page.md', join(work, 'dangling/gone.md'));

  const inherited = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const env = { ...inherited, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  const git = (...args: string[]) => execFileSync('git', args, { cwd: work, env, stdio: 'ignore' });
  git('init', '--quiet', '--initial-branch=main');
  git('add', '.');
  git('commit', '--quiet', '-m', 'init');
  repo = `file://${work}`;
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => warn.mockRestore());

function vendor(...paths: string[]): string {
  const dest = mkdtempSync(join(root, 'dest-'));
  vendorGit(repo, 'main', paths, dest);
  return dest;
}

describe('vendorGit symlinks', () => {
  it.each([
    ['an absolute link', 'abs', 'leak.md'],
    ['a relative link that climbs out', 'climb', 'leak.md'],
    ['a directory link', 'dir', 'leak'],
    ['a link into .git', 'git', 'leak.md'],
  ])('skips %s nested in a copied directory, and says so', (_name, dir, link) => {
    const dest = vendor(dir);
    expect(readdirSync(join(dest, dir))).toEqual(['page.md']);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`skipped ${dir}/${link}`));
  });

  it.each(['abs/leak.md', 'climb/leak.md', 'dir/leak', 'git/leak.md'])('skips %s when it is the vendored path itself', (path) => {
    expect(existsSync(join(vendor(path), path))).toBe(false);
  });

  it('skips a path that reaches outside through a linked parent', () => {
    expect(existsSync(join(vendor('dir/leak', 'dir/leak/secret.md'), 'dir/leak/secret.md'))).toBe(false);
  });

  it('skips links out of the clone when they are listed through a glob', () => {
    expect(readdirSync(join(vendor('abs/*.md'), 'abs'))).toEqual(['page.md']);
  });

  it('skips a dangling link nested in a copied directory', () => {
    expect(readdirSync(join(vendor('dangling'), 'dangling'))).toEqual(['page.md']);
  });

  it('copies links that stay inside the clone as plain files', () => {
    const dest = vendor('inside');
    expect(readFileSync(join(dest, 'inside/alias.md'), 'utf8')).toBe('page');
    expect(readFileSync(join(dest, 'inside/alias/page.md'), 'utf8')).toBe('page');
    expect(lstatSync(join(dest, 'inside/alias.md')).isSymbolicLink()).toBe(false);
    expect(lstatSync(join(dest, 'inside/alias')).isSymbolicLink()).toBe(false);
  });
});
