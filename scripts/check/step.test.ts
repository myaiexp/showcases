// step: only a child that exits 0 passes, with and without the cross-worktree lock
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LOCK_TIMEOUT_STATUS, LOCK_WAIT_SECONDS, onPath, step, type StepOptions, type StepResult } from './run.ts';

let dir: string;
let errors: string[];

const node = (code: string, opts?: StepOptions): StepResult => step('a step', process.execPath, ['-e', code], opts);

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'step-test-'));
  errors = [];
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation((message: string) => void errors.push(message));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

describe('step', () => {
  it('passes a command that exits 0, with its label and duration', () => {
    const result = node('');
    expect(result).toMatchObject({ label: 'a step', ok: true });
    expect(result.seconds).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });

  it('fails a command that exits non-zero', () => {
    expect(node('process.exit(3)').ok).toBe(false);
  });

  it('fails a command killed by a signal, which has no exit status', () => {
    expect(node('process.kill(process.pid, "SIGKILL"); setInterval(() => {}, 1000)').ok).toBe(false);
  });

  it('fails a command that cannot start, and says which', () => {
    expect(step('a step', join(dir, 'missing'), []).ok).toBe(false);
    expect(errors).toEqual([expect.stringContaining(`could not start ${join(dir, 'missing')}`)]);
  });

  it('adds env to the inherited environment', () => {
    vi.stubEnv('STEP_INHERITED', 'kept');
    const code = 'process.exit(process.env.STEP_INHERITED === "kept" && process.env.STEP_ADDED === "new" ? 0 : 1)';
    expect(node(code, { env: { STEP_ADDED: 'new' } }).ok).toBe(true);
    expect(node(code).ok).toBe(false);
  });
});

describe.skipIf(!onPath('flock'))('step under a lock', () => {
  it('reports the exit of the command, not of flock', () => {
    const lock = join(dir, 'lock');
    expect(node('', { lock }).ok).toBe(true);
    expect(node('process.exit(3)', { lock }).ok).toBe(false);
    expect(node('process.kill(process.pid, "SIGKILL"); setInterval(() => {}, 1000)', { lock }).ok).toBe(false);
    expect(step('a step', join(dir, 'missing'), [], { lock }).ok).toBe(false);
  });
});

describe('step when the lock never frees', () => {
  it('fails, names the lock, and asks flock for the documented wait and status', () => {
    // The real wait is an hour, so a stand-in flock finds the lock held and then times out.
    const flock = join(dir, 'flock');
    const wait = `-w ${LOCK_WAIT_SECONDS} -E ${LOCK_TIMEOUT_STATUS}`;
    writeFileSync(flock, `#!/bin/sh\n[ "$1" = -n ] && exit 1\n[ "$1 $2 $3 $4" = "${wait}" ] && exit ${LOCK_TIMEOUT_STATUS}\nexit 0\n`);
    chmodSync(flock, 0o755);
    vi.stubEnv('PATH', `${dir}${delimiter}${process.env['PATH'] ?? ''}`);
    const lock = join(dir, 'lock');
    expect(node('', { lock }).ok).toBe(false);
    expect(errors).toEqual([`a step: gave up after ${LOCK_WAIT_SECONDS}s waiting for ${lock}`]);
  });
});
