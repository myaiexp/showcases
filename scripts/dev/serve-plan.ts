// pnpm dev's memory caps, its arguments, and the command that prepares its deps
import { constants } from 'node:os';
import { LOCK_TIMEOUT_STATUS, LOCK_WAIT_SECONDS } from '../check/run.ts';
import { cappedCommand, type Cap, type Tools } from './capped.ts';

/**
 * Measured 2026-12-16 on the VPS with 92 galleries. Serving every module of every gallery
 * (86k requests) peaked the dev server's cgroup at 3.2 GB, with the JS heap flat at 1.6 GB
 * across repeated reloads. A dev server that bundled in process would outgrow its cap, which is why
 * scripts/dev/bundle-guard.ts stops it from doing so.
 */
export const DEV_CAP: Cap = { unit: 'showcases-dev-vite', memoryMax: '6G', swapMax: '1G' };
/**
 * Measured 2026-12-25 on aino (32 threads) with 623 dependencies: 6.1 to 6.9 GB with this
 * environment and no source maps (prebundle.ts), 7.7 to 7.9 GB without the environment, and
 * 9.3 to 9.9 GB as Vite does it, which the cap killed on some runs (idea #9901).
 */
export const PREBUNDLE_CAP: Cap = { unit: 'showcases-dev-prebundle', memoryMax: '10G', swapMax: '2G' };

/**
 * Rolldown allocates with mimalloc, which keeps freed pages for a while in case they are
 * wanted again. A delay of 0 returns them at once, and the bundle takes no longer for it.
 */
export const PREBUNDLE_ENV = { MIMALLOC_PURGE_DELAY: '0' };

export interface PrebundleState {
  /** This worktree's bundle was made for the current key (deps-key.ts isPrepared). */
  prepared: boolean;
  /** The heavy-step lock shared by every worktree, or null where there is none. */
  lock: string | null;
  tools: Tools;
}

/**
 * The command that brings this worktree's bundle up to date, or null when it is. It waits
 * for the heavy-step lock, so it never runs beside another worktree's bundle, full test
 * run or vite build.
 */
export function prebundleArgv(state: PrebundleState, node: readonly string[], pid = process.pid): string[] | null {
  if (state.prepared) return null;
  const capped = cappedCommand(node, PREBUNDLE_CAP, state.tools, pid);
  if (!state.lock) return capped;
  return ['flock', '-w', String(LOCK_WAIT_SECONDS), '-E', String(LOCK_TIMEOUT_STATUS), state.lock, ...capped];
}

/**
 * Why bundling failed, in words. Under the lock the command runs inside flock, which reports a
 * killed command as exit status 128 + the signal, not as a signal of its own.
 */
export function bundleFailure(res: { status: number | null; signal: NodeJS.Signals | null }, lock: string | null): string {
  const killedBy = (signal: NodeJS.Signals): boolean => res.signal === signal || res.status === 128 + constants.signals[signal];
  if (killedBy('SIGKILL')) {
    return (
      `bundling dependencies was killed, most likely for memory (cap ${PREBUNDLE_CAP.memoryMax}, ` +
      'and it is first in line when the box runs out). Run pnpm dev again once the box is quieter.'
    );
  }
  if (res.status === LOCK_TIMEOUT_STATUS) return `gave up waiting for ${lock}`;
  const stopped = (['SIGINT', 'SIGTERM', 'SIGHUP'] as const).find(killedBy) ?? res.signal;
  if (stopped) return `bundling dependencies was stopped (${stopped})`;
  return 'bundling dependencies failed (the error is above).';
}

/** `print`: an option that makes Vite print something and exit, so nothing is prepared for it. */
export type ParsedArgs = { print: string } | { viteArgs: string[]; force: boolean; replace: boolean } | { refused: string };

const PRINTS = new Set(['--help', '-h', '--version', '-v']);

/**
 * Vite options that change the config hash (mode, config file) would make the server's
 * hash differ from the bundle's, and the server would bundle inside itself. Vite's
 * --force would bundle inside it too; here it means a fresh bundle outside. --replace stops
 * the worktree's running dev server and starts this one (scripts/dev/server-reuse.ts).
 */
export function parseArgs(args: readonly string[]): ParsedArgs {
  const print = args.find((arg) => PRINTS.has(arg));
  if (print) return { print };
  const viteArgs: string[] = [];
  let force = false;
  let replace = false;
  for (const arg of args) {
    const name = arg.split('=')[0];
    if (name === '--force') force = true;
    else if (name === '--replace') replace = true;
    else if (name === '--mode' || name === '-m' || name === '--config' || name === '-c') {
      return { refused: `${name} gives the server a different bundle than pnpm dev prepares; use pnpm exec vite` };
    } else viteArgs.push(arg);
  }
  return { viteArgs, force, replace };
}
