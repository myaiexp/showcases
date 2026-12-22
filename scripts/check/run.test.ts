// changedPaths against a temp git repo: every kind of change is listed, and a git failure throws
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { changedPaths } from './run.ts';

let repo: string;

const git = (...args: string[]): string => execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

function write(path: string, text = path): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

function commit(message: string): void {
  git('add', '-A');
  git('commit', '--quiet', '-m', message);
}

beforeEach(() => {
  // A git hook up the chain sets GIT_DIR and friends, which would point changedPaths and
  // these commands at the real repo, so drop every inherited GIT_ variable.
  for (const key of Object.keys(process.env)) if (key.startsWith('GIT_')) vi.stubEnv(key, undefined);
  for (const who of ['AUTHOR', 'COMMITTER']) {
    vi.stubEnv(`GIT_${who}_NAME`, 't');
    vi.stubEnv(`GIT_${who}_EMAIL`, 't@t');
  }
  repo = mkdtempSync(join(tmpdir(), 'changed-paths-test-'));
  git('init', '--quiet', '--initial-branch=master');
  for (const name of ['committed', 'staged', 'unstaged', 'deleted', 'renamed', 'same']) write(`packages/a/${name}.ts`);
  write('.gitignore', 'ignored/\n');
  commit('init');
  git('checkout', '--quiet', '-b', 'work');
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(repo, { recursive: true, force: true });
});

describe('changedPaths', () => {
  it('lists committed, staged, unstaged, deleted and untracked paths once each', () => {
    write('packages/a/committed.ts', 'edit');
    commit('edit');
    write('packages/a/staged.ts', 'edit');
    git('add', '-A');
    write('packages/a/unstaged.ts', 'edit');
    write('packages/a/committed.ts', 'edit again');
    rmSync(join(repo, 'packages/a/deleted.ts'));
    write('packages/b/untracked.ts');
    write('ignored/x.ts');
    expect(changedPaths(repo).sort()).toEqual([
      'packages/a/committed.ts',
      'packages/a/deleted.ts',
      'packages/a/staged.ts',
      'packages/a/unstaged.ts',
      'packages/b/untracked.ts',
    ]);
  });

  it('lists both sides of a rename, so the package a file left is checked too', () => {
    mkdirSync(join(repo, 'packages/b'));
    renameSync(join(repo, 'packages/a/renamed.ts'), join(repo, 'packages/b/renamed.ts'));
    commit('move');
    expect(changedPaths(repo).sort()).toEqual(['packages/a/renamed.ts', 'packages/b/renamed.ts']);
  });

  it('lists paths git would quote as they are on disk', () => {
    const odd = ['packages/a/ä.ts', 'packages/a/tab\there.ts', 'packages/a/new\nline.ts'];
    write('packages/c/日本.ts');
    commit('non-ascii');
    for (const path of odd) write(path);
    expect(changedPaths(repo).sort()).toEqual([...odd, 'packages/c/日本.ts'].sort());
  });

  it('ignores what master gained since the branch left it', () => {
    git('checkout', '--quiet', 'master');
    write('packages/a/on-master.ts');
    commit('master moves on');
    git('checkout', '--quiet', 'work');
    write('packages/b/mine.ts');
    expect(changedPaths(repo)).toEqual(['packages/b/mine.ts']);
  });

  it('throws when the diff fails, instead of checking the untracked files alone', () => {
    write('packages/a/same.ts', 'edit');
    write('packages/b/untracked.ts');
    // Without master's tree object, merge-base and ls-files still work and only the diff fails.
    const tree = git('rev-parse', 'master^{tree}').trim();
    rmSync(join(repo, '.git/objects', tree.slice(0, 2), tree.slice(2)));
    expect(() => changedPaths(repo)).toThrow(/git diff .*failed/);
  });

  it('asks for package names when there is no master', () => {
    git('branch', '--quiet', '-D', 'master');
    expect(() => changedPaths(repo)).toThrow(/no master branch/);
  });

  it('compares with origin/master when there is no local master', () => {
    git('update-ref', 'refs/remotes/origin/master', 'master');
    git('branch', '--quiet', '-D', 'master');
    write('packages/b/mine.ts');
    expect(changedPaths(repo)).toEqual(['packages/b/mine.ts']);
  });
});
