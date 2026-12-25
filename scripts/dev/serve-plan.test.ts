// What pnpm dev runs before the dev server, and which Vite arguments it accepts
import { expect, it } from 'vitest';
import { bundleFailure, parseArgs, prebundleArgv, type PrebundleState } from './serve-plan.ts';

const tools = { systemdRun: false, choom: false };
const node = ['node', 'scripts/dev/prebundle.ts'];
const state: PrebundleState = { prepared: false, lock: '/repo/.git/showcases-check.lock', tools };

it('runs nothing when this worktree is already prepared for its key', () => {
  expect(prebundleArgv({ ...state, prepared: true }, node)).toBeNull();
});

it('bundles under the lock every heavy step takes', () => {
  expect(prebundleArgv(state, node)).toEqual(['flock', '-w', '3600', '-E', '75', '/repo/.git/showcases-check.lock', ...node]);
});

it('bundles unlocked where there is no lock', () => {
  expect(prebundleArgv({ ...state, lock: null }, node)).toEqual(node);
});

it('caps the bundling process, inside the lock wait', () => {
  const argv = prebundleArgv({ ...state, tools: { systemdRun: true, choom: true } }, node, 7);
  expect(argv?.slice(0, 6)).toEqual(['flock', '-w', '3600', '-E', '75', '/repo/.git/showcases-check.lock']);
  expect(argv?.slice(6, 12)).toEqual(['systemd-run', '--user', '--scope', '--quiet', '--collect', '--unit=showcases-dev-prebundle-7']);
  expect(argv?.slice(-2)).toEqual(node);
});

it('names a memory kill, also when flock reports it as an exit status', () => {
  // flock exits 128 + the signal of the command it ran, so the kill arrives as a status there.
  for (const res of [{ status: 137, signal: null }, { status: null, signal: 'SIGKILL' as const }]) {
    expect(bundleFailure(res, '/repo/lock')).toMatch(/killed.*memory.*10G/);
  }
  expect(bundleFailure({ status: 1, signal: null }, '/repo/lock')).toMatch(/error is above/);
  expect(bundleFailure({ status: 75, signal: null }, '/repo/lock')).toMatch(/gave up waiting for \/repo\/lock/);
  for (const res of [{ status: 143, signal: null }, { status: null, signal: 'SIGTERM' as const }]) {
    expect(bundleFailure(res, null)).toMatch(/stopped \(SIGTERM\)/);
  }
});

it('passes server options through to Vite', () => {
  expect(parseArgs(['--port', '5180', '--host'])).toEqual({ viteArgs: ['--port', '5180', '--host'], force: false, replace: false });
});

it('turns --force into a fresh bundle outside the server, not one inside it', () => {
  expect(parseArgs(['--force', '--port', '5180'])).toEqual({ viteArgs: ['--port', '5180'], force: true, replace: false });
});

it('takes --replace for itself rather than passing it to Vite', () => {
  expect(parseArgs(['--replace', '--port', '5180'])).toEqual({ viteArgs: ['--port', '5180'], force: false, replace: true });
});

it('only prints for --help and --version, whatever else is given', () => {
  for (const args of [['--help'], ['-h'], ['--port', '5180', '--help'], ['--version'], ['-v']]) {
    expect(parseArgs(args), args.join(' ')).toEqual({ print: args.at(-1) });
  }
});

it('refuses options that would give the server a different bundle hash than the prebundle', () => {
  for (const args of [['--mode', 'production'], ['--mode=x'], ['-m', 'x'], ['-c', 'other.ts'], ['--config', 'x.ts'], ['--config=x.ts']]) {
    expect(parseArgs(args), args.join(' ')).toHaveProperty('refused');
  }
});
