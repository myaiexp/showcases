// Runs a command for its output, with a time limit that turns a hang into an error
import { execFileSync, type ExecFileSyncOptionsWithStringEncoding } from 'node:child_process';

export interface RunOptions extends Omit<ExecFileSyncOptionsWithStringEncoding, 'encoding' | 'timeout' | 'killSignal'> {
  timeoutMs: number;
}

/** The command's stdout. Throws execFileSync's own error when it fails, one naming it when it hangs. */
export function run(command: string, args: readonly string[], { timeoutMs, ...options }: RunOptions): string {
  try {
    // SIGKILL: execFileSync waits for the exit, so a child that ignores SIGTERM would still hang it.
    return execFileSync(command, args, { ...options, encoding: 'utf8', timeout: timeoutMs, killSignal: 'SIGKILL' });
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ETIMEDOUT') throw err;
    throw new Error(`${[command, ...args].join(' ')} did not finish within ${timeoutMs / 1000}s`, { cause: err });
  }
}
