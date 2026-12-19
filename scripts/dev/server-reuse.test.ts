// pnpm dev's start: reuse the worktree's running server, wait for a starting one, or replace it
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { claim, processStart, readRecord, update, type Proc } from './server-record.ts';
import { claimOrReuse } from './server-reuse.ts';

let root: string;
const children: ChildProcess[] = [];
const me: Proc = { pid: process.pid, start: processStart(process.pid) };
const quiet = { log: () => {}, pollMs: 20 };

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'showcases-reuse-'));
});
afterEach(() => {
  for (const c of children.splice(0)) c.kill('SIGKILL');
  rmSync(root, { recursive: true, force: true });
});

/** A live process standing in for another pnpm dev; `stubborn` ignores SIGTERM. */
async function other(stubborn = false): Promise<Proc> {
  const code = `${stubborn ? "process.on('SIGTERM', () => {});" : ''} setInterval(() => {}, 1000); console.log('up');`;
  const child = spawn(process.execPath, ['-e', code], { stdio: ['ignore', 'pipe', 'ignore'] });
  children.push(child);
  await new Promise((r) => child.stdout!.once('data', r));
  return { pid: child.pid!, start: processStart(child.pid!) };
}

it('claims a worktree nobody serves', async () => {
  expect(await claimOrReuse({ root, replace: false, me, ...quiet })).toEqual({ claimed: true });
});

it("hands back the running server's URL instead of starting another", async () => {
  const holder = await other();
  claim(root, holder);
  update(root, holder, (r) => ({ ...r, server: holder, url: 'http://localhost:5174/' }));
  expect(await claimOrReuse({ root, replace: false, me, ...quiet })).toEqual({ reuse: 'http://localhost:5174/' });
  expect(readRecord(root)?.holder.pid).toBe(holder.pid);
});

it('waits for a server that is still starting, then reuses it', async () => {
  const holder = await other();
  claim(root, holder);
  setTimeout(() => update(root, holder, (r) => ({ ...r, server: holder, url: 'http://localhost:5175/' })), 100);
  expect(await claimOrReuse({ root, replace: false, me, ...quiet })).toEqual({ reuse: 'http://localhost:5175/' });
});

it('serves the worktree itself when the starting server dies', async () => {
  const holder = await other();
  claim(root, holder);
  setTimeout(() => children[0]!.kill('SIGKILL'), 100);
  expect(await claimOrReuse({ root, replace: false, me, ...quiet })).toEqual({ claimed: true });
  expect(readRecord(root)?.holder.pid).toBe(process.pid);
});

it('gives up on a server that never comes up, pointing at --replace', async () => {
  claim(root, await other());
  const result = await claimOrReuse({ root, replace: false, me, ...quiet, waitMs: 100 });
  expect(result).toHaveProperty('failed', expect.stringContaining('--replace'));
});

it('--replace stops the running server and takes over', async () => {
  const holder = await other();
  claim(root, holder);
  update(root, holder, (r) => ({ ...r, server: holder, url: 'http://localhost:5176/' }));
  expect(await claimOrReuse({ root, replace: true, me, ...quiet })).toEqual({ claimed: true });
  expect(readRecord(root)?.holder.pid).toBe(process.pid);
});

it('--replace reports a server that will not stop, and leaves it the claim', async () => {
  const holder = await other(true);
  claim(root, holder);
  const result = await claimOrReuse({ root, replace: true, me, ...quiet, stopMs: 200 });
  expect(result).toHaveProperty('failed', expect.stringContaining('did not stop'));
  expect(readRecord(root)?.holder.pid).toBe(holder.pid);
});
