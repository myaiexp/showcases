// Claim file: which process serves this worktree's dev server, and its URL
import { linkSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Why this exists (idea #9011): a second dev server in a worktree that already serves one
 * doubles its memory (3 GB each), and on 2026-12-19 that filled the VPS's swap. So one
 * process at a time holds this worktree's claim, and anyone else gets its URL instead.
 *
 * A claim names its holder by pid and that pid's start time, so a holder that crashed, or
 * a pid the kernel has since handed to something else, reads as gone: the next pnpm dev
 * takes the claim over rather than being blocked by a dead one.
 */

export interface Proc {
  pid: number;
  /** Start time from /proc/<pid>/stat, in clock ticks since boot; null off Linux. */
  start: number | null;
}

export interface ServerRecord {
  /** The process that claimed the worktree: pnpm dev's launcher, or a raw Vite server. */
  holder: Proc;
  /** The Vite server serving it, once one is up. Same as holder for a raw Vite server. */
  server?: Proc;
  url?: string;
}

export function recordFile(root: string): string {
  return path.join(root, 'node_modules', '.vite', 'showcases-dev-server.json');
}

/** Fields of /proc/<pid>/stat after the command name, or null off Linux or once it is gone. */
function statFields(pid: number): string[] | null {
  try {
    const stat = readFileSync(`/proc/${pid}/stat`, 'utf8');
    // The command name (field 2) is in parentheses and may hold spaces.
    return stat.slice(stat.lastIndexOf(')') + 2).split(' ');
  } catch {
    return null;
  }
}

/** Start time (field 22), in clock ticks since boot. */
export function processStart(pid: number): number | null {
  const start = Number(statFields(pid)?.[19]);
  return Number.isFinite(start) ? start : null;
}

export function self(): Proc {
  return { pid: process.pid, start: processStart(process.pid) };
}

export function isAlive(proc: Proc): boolean {
  try {
    process.kill(proc.pid, 0);
  } catch (error) {
    // EPERM: it exists but belongs to someone else, so it is not ours either way.
    if ((error as NodeJS.ErrnoException).code !== 'EPERM') return false;
  }
  // A zombie (state Z) has exited and only waits for its parent to reap it.
  if (statFields(proc.pid)?.[0] === 'Z') return false;
  return proc.start === null || processStart(proc.pid) === proc.start;
}

export function readRecord(root: string): ServerRecord | null {
  try {
    const record = JSON.parse(readFileSync(recordFile(root), 'utf8')) as ServerRecord;
    return typeof record?.holder?.pid === 'number' ? record : null;
  } catch {
    return null;
  }
}

/** A record whose holder or server still runs. */
export function isLive(record: ServerRecord): boolean {
  return isAlive(record.holder) || (record.server !== undefined && isAlive(record.server));
}

export type Claim = { claimed: true } | { claimed: false; record: ServerRecord };

/**
 * Takes this worktree's claim for `holder`, unless another live process holds it. The file is
 * created whole by a hard link, so of two processes claiming at once exactly one wins and
 * neither ever reads a half-written record.
 */
export function claim(root: string, holder: Proc = self()): Claim {
  const file = recordFile(root);
  mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${holder.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify({ holder } satisfies ServerRecord));
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        linkSync(tmp, file);
        return { claimed: true };
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      }
      const record = readRecord(root);
      // Its own claim already: a raw Vite server restarting in process claims again.
      if (record && record.holder.pid === holder.pid && record.holder.start === holder.start) return { claimed: true };
      if (record && isLive(record)) return { claimed: false, record };
      // Left by a holder that is gone (or unreadable): remove it and try again. Another
      // claimer may remove and win in between, which the next link attempt finds out.
      try {
        unlinkSync(file);
      } catch {}
    }
    const record = readRecord(root);
    if (record) return { claimed: false, record };
    throw new Error(`could not claim ${file}`);
  } finally {
    unlinkSync(tmp);
  }
}

/** Rewrites the holder's record whole (rename), as long as `holder` still holds it. */
export function update(root: string, holder: Proc, change: (record: ServerRecord) => ServerRecord): boolean {
  const record = readRecord(root);
  if (!record || record.holder.pid !== holder.pid) return false;
  const file = recordFile(root);
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(change(record)));
  renameSync(tmp, file);
  return true;
}

/** Gives the claim up, if `holder` still holds it. */
export function release(root: string, holder: Proc): void {
  const record = readRecord(root);
  if (!record || record.holder.pid !== holder.pid) return;
  try {
    unlinkSync(recordFile(root));
  } catch {}
}

