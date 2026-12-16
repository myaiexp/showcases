// Runs a dev process in its own memory-capped scope, first for the OOM killer
import { spawnSync } from 'node:child_process';
import { onPath } from '../check/run.ts';

/**
 * Why this exists: a session's processes share its tmux pane's cgroup, and nothing caps
 * it. On 2026-12-10 the dev server's growth plus a deploy's type-check and a test run
 * exhausted the VPS, and the kernel's OOM killer took the deploy between merge and push.
 * In a scope of its own, a dev process that outgrows its cap is killed inside that scope
 * (a cgroup OOM touches nothing else), and with oom_score_adj 500 a box-wide OOM picks it
 * before a deploy, a test run or a session. A dev server is the cheapest thing to restart.
 *
 * A scope (not a service) keeps the process a child of the launcher, in the foreground,
 * with its output and Ctrl-C as before. systemd scopes take no OOMScoreAdjust, hence choom.
 */

export interface Cap {
  /** Unit name prefix; the launcher's pid is appended so worktrees never collide. */
  unit: string;
  memoryMax: string;
  /** Without a swap cap, a scope at MemoryMax pushes the box into swap instead of failing. */
  swapMax: string;
}

export interface Tools {
  systemdRun: boolean;
  choom: boolean;
}

export const OOM_SCORE_ADJ = 500;

export function cappedCommand(argv: readonly string[], cap: Cap, tools: Tools, pid = process.pid): string[] {
  const choom = tools.choom ? ['choom', '-n', String(OOM_SCORE_ADJ), '--'] : [];
  if (!tools.systemdRun) return [...choom, ...argv];
  return [
    'systemd-run',
    '--user',
    '--scope',
    '--quiet',
    // A scope that ends in failure (an OOM kill) is removed instead of lingering as failed.
    '--collect',
    `--unit=${cap.unit}-${pid}`,
    '-p',
    `MemoryMax=${cap.memoryMax}`,
    '-p',
    `MemorySwapMax=${cap.swapMax}`,
    ...choom,
    ...argv,
  ];
}

/** What this machine offers. A user manager must answer for systemd-run --user to work. */
export function detectTools(): Tools {
  const systemdRun =
    process.platform === 'linux' &&
    onPath('systemd-run') &&
    spawnSync('systemd-run', ['--user', '--scope', '--quiet', '--collect', '-p', 'MemoryMax=1G', 'true'], { stdio: 'ignore' }).status === 0;
  return { systemdRun, choom: process.platform === 'linux' && onPath('choom') };
}
