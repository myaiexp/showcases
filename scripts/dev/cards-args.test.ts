// What cards:snapshot and cards:compare accept, and what they answer to --help and to a bad call
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { compareArgs, snapshotArgs } from './cards-args.ts';

describe('snapshotArgs', () => {
  it('takes an output file, packages and the defaults', () => {
    expect(snapshotArgs(['out.json', 'd3', 'pts'])).toEqual({
      out: 'out.json',
      pkgs: ['d3', 'pts'],
      base: 'http://localhost:5173/',
      query: { limit: 16, offset: 0, keep: 4, settle: 600 },
      cardTimeoutMs: 90_000,
    });
  });

  it('reads every option', () => {
    const argv = 'out.json d3 --base http://localhost:5180 --limit 2 --offset 3 --keep 1 --settle 0 --slugs a,,b --card-timeout 5'.split(' ');
    expect(snapshotArgs(argv)).toMatchObject({
      base: 'http://localhost:5180/',
      query: { limit: 2, offset: 3, keep: 1, settle: 0, slugs: ['a', 'b'] },
      cardTimeoutMs: 5000,
    });
  });

  it.each([
    [['out.json'], /package/],
    [[], /package/],
    [['out.json', 'd3', '--nope'], /--nope/],
    [['out.json', 'd3', '--base'], /--base/],
    [['out.json', 'd3', '--base='], /--base/],
    [['out.json', 'd3', '--base', 'localhost:5173'], /--base/],
    [['out.json', 'd3', '--limit', '0'], /--limit/],
    [['out.json', 'd3', '--keep', 'two'], /--keep/],
  ])('refuses %j, naming what is wrong', (argv, problem) => {
    expect(snapshotArgs(argv)).toEqual({ error: expect.stringMatching(problem) });
  });
});

describe('compareArgs', () => {
  it('takes two snapshots', () => {
    expect(compareArgs(['a.json', 'b.json'])).toEqual({ before: 'a.json', after: 'b.json' });
  });

  it.each([[[]], [['a.json']], [['a.json', 'b.json', 'c.json']], [['a.json', 'b.json', '--nope']]])('refuses %j', (argv) => {
    expect(compareArgs(argv)).toHaveProperty('error');
  });
});

describe.each(['snapshot', 'compare'])('cards-%s', (name) => {
  const run = (...args: string[]) => spawnSync(process.execPath, [path.join(import.meta.dirname, `cards-${name}.ts`), ...args], { encoding: 'utf8' });

  it.each(['--help', '-h'])('%s prints the usage and succeeds', (flag) => {
    const res = run(flag);
    expect(res).toMatchObject({ status: 0, stderr: '' });
    expect(res.stdout).toMatch(new RegExp(`^usage: pnpm cards:${name} <`));
  });

  it('answers a bad option with one line and the usage, and exits 2', () => {
    const res = run('--nope');
    expect(res).toMatchObject({ status: 2, stdout: '' });
    expect(res.stderr).toMatch(new RegExp(`^cards-${name}: .*--nope.*\\nusage: pnpm cards:${name} <`));
    expect(res.stderr).not.toContain('node:internal');
  });
});
