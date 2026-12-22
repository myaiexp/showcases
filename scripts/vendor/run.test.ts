// run() returns a command's output, and turns one that hangs into an error naming it
import { describe, expect, it } from 'vitest';
import { run } from './run.ts';

describe('run', () => {
  it('returns what the command printed', () => {
    expect(run('node', ['-e', 'console.log(1)'], { timeoutMs: 20_000 })).toBe('1\n');
  });

  it('stops a command that hangs and says which one, and for how long it waited', () => {
    expect(() => run('sleep', ['30'], { timeoutMs: 100 })).toThrow('sleep 30 did not finish within 0.1s');
  });

  it('stops a command that ignores SIGTERM', () => {
    const stubborn = "process.on('SIGTERM', () => {}); setTimeout(() => {}, 8000); console.log('up')";
    const started = Date.now();
    expect(() => run('node', ['-e', stubborn], { timeoutMs: 1500 })).toThrow(/did not finish/);
    expect(Date.now() - started).toBeLessThan(6000);
  });

  it('passes on the error of a command that fails, with its stderr', () => {
    const fail = (): string => run('node', ['-e', "console.error('429 daily'); process.exit(3)"], { timeoutMs: 20_000, stdio: ['ignore', 'pipe', 'pipe'] });
    expect(fail).toThrow(expect.objectContaining({ status: 3, stderr: '429 daily\n' }));
  });
});
