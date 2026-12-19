// pnpm dev's start: claim the worktree, reuse its running server, or replace it
import { claim, isAlive, isLive, readRecord, self, type Proc, type ServerRecord } from './server-record.ts';

/**
 * A worktree serves one dev server (server-record.ts). Starting pnpm dev where one runs
 * hands back that server's URL; a holder still bundling or restarting is waited for, since
 * it will have a URL shortly. --replace stops the holder and takes over, for a deliberate
 * restart (a bigger heap, a wedged server).
 */

export type Start = { claimed: true } | { reuse: string } | { failed: string };

export interface ReuseOptions {
  root: string;
  replace: boolean;
  log: (msg: string) => void;
  me?: Proc;
  /** How long to wait for a starting server's URL before giving up. */
  waitMs?: number;
  /** How long a replaced holder gets to stop. */
  stopMs?: number;
  pollMs?: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function claimOrReuse(opts: ReuseOptions): Promise<Start> {
  const { root, log, me = self(), waitMs = 15 * 60_000, stopMs = 20_000, pollMs = 500 } = opts;
  let first = claim(root, me);
  if (first.claimed) return first;
  if (opts.replace) {
    const stopped = await stop(first.record, log, stopMs, pollMs);
    if (!stopped) {
      // A launcher still bundling dependencies handles SIGTERM only when the bundle is done.
      const why = first.record.url ? '' : ' (it may still be bundling dependencies, and stops once that ends; try again then)';
      return { failed: `this worktree's dev server (pid ${first.record.holder.pid}) did not stop within ${stopMs / 1000}s${why}` };
    }
    first = claim(root, me);
    if (first.claimed) return first;
    return { failed: `another dev server claimed this worktree (pid ${first.record.holder.pid}) while the old one stopped` };
  }
  let record: ServerRecord | null = first.record;
  if (!record.url) log(`this worktree's dev server (pid ${record.holder.pid}) is starting: waiting for its URL`);
  const end = Date.now() + waitMs;
  for (;;) {
    if (record?.url && record.server && isAlive(record.server)) return { reuse: record.url };
    if (!record || !isLive(record)) {
      // It died while starting: serve the worktree ourselves.
      const next = claim(root, me);
      if (next.claimed) return next;
      record = next.record;
      continue;
    }
    if (Date.now() > end) return { failed: `this worktree's dev server (pid ${record.holder.pid}) has not come up in ${waitMs / 60_000} minutes; pnpm dev --replace restarts it` };
    await sleep(pollMs);
    record = readRecord(root);
  }
}

/** SIGTERM to the holder (pnpm dev stops its own server), or to an orphaned server. */
async function stop(record: ServerRecord, log: (msg: string) => void, stopMs: number, pollMs: number): Promise<boolean> {
  const procs = [record.holder, record.server].filter((p): p is Proc => p !== undefined && isAlive(p));
  const target = procs[0];
  if (!target) return true;
  log(`--replace: stopping this worktree's dev server (pid ${target.pid})`);
  try {
    process.kill(target.pid, 'SIGTERM');
  } catch {}
  const end = Date.now() + stopMs;
  while (procs.some(isAlive)) {
    if (Date.now() > end) return false;
    await sleep(pollMs);
  }
  return true;
}
