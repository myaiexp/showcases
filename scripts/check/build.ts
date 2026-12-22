// How the full check runs the whole-site build: on another machine where build-lock can send it
import { spawnSync } from 'node:child_process';

/** What `build-lock --help` prints, or null where there is no build-lock (CI). */
export function buildLockHelp(): string | null {
  const res = spawnSync('build-lock', ['--help'], { encoding: 'utf8' });
  return res.status === 0 ? res.stdout : null;
}

/**
 * The build step's command. The build peaks near 19 GB on a 32-thread machine and took the
 * VPS down at 8 GB, so there it runs on another machine or not at all (--no-local). An
 * older build-lock would take `--check` for a command name, hence the look at its help.
 */
export function buildCommand(help: string | null, vite: string): [string, string[]] {
  return help?.includes('build-lock --check') ? ['build-lock', ['--check', '--no-local', 'vite', 'build']] : [vite, ['build']];
}
