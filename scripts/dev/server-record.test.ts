// The worktree's dev-server claim: one live holder, and dead or recycled pids never block
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { claim, isAlive, processStart, readRecord, recordFile, release, self, update } from './server-record.ts';

let root: string;
beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'showcases-record-'));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** A pid that existed a moment ago and does not now. */
function deadPid(): number {
  return Number(spawnSync(process.execPath, ['-e', 'console.log(process.pid)']).stdout.toString().trim());
}

it('gives the claim to the first claimer', () => {
  expect(claim(root, self())).toEqual({ claimed: true });
  expect(readRecord(root)?.holder.pid).toBe(process.pid);
});

it('refuses a second claimer while the holder runs, naming the holder', () => {
  claim(root, self());
  const result = claim(root, { pid: 424242, start: null });
  expect(result).toMatchObject({ claimed: false, record: { holder: { pid: process.pid } } });
});

it('lets the holder claim again, as a raw Vite server restarting in process does', () => {
  claim(root, self());
  expect(claim(root, self())).toEqual({ claimed: true });
});

it('takes over a claim whose holder has exited', () => {
  claim(root, { pid: deadPid(), start: null });
  expect(claim(root, self())).toEqual({ claimed: true });
  expect(readRecord(root)?.holder.pid).toBe(process.pid);
});

it('takes over a claim whose pid now belongs to another process', () => {
  const start = processStart(process.pid);
  expect(start).not.toBeNull();
  const recycled = { pid: process.pid, start: start! + 1 };
  expect(isAlive(recycled)).toBe(false);
  claim(root, recycled);
  expect(claim(root, { pid: 424242, start: null })).toEqual({ claimed: true });
});

it('takes over an unreadable claim file', () => {
  claim(root, self());
  writeFileSync(recordFile(root), '{not json');
  expect(claim(root, self())).toEqual({ claimed: true });
});

it('lets only the holder update or release the claim', () => {
  const me = self();
  claim(root, me);
  expect(update(root, { pid: 424242, start: null }, (r) => ({ ...r, url: 'http://x/' }))).toBe(false);
  expect(update(root, me, (r) => ({ ...r, url: 'http://localhost:5173/' }))).toBe(true);
  expect(JSON.parse(readFileSync(recordFile(root), 'utf8')).url).toBe('http://localhost:5173/');
  release(root, { pid: 424242, start: null });
  expect(readRecord(root)).not.toBeNull();
  release(root, me);
  expect(readRecord(root)).toBeNull();
});


it("takes a dead holder's claim over only after re-reading it under the lock", async () => {
  // The race it closes: two starts both read a dead holder's record; the first replaces it,
  // and the second must not then delete that fresh claim. Holding the lock here pauses a
  // takeover between its first read and its delete.
  const mod = fileURLToPath(new URL('./server-record.ts', import.meta.url));
  claim(root, { pid: deadPid(), start: null });
  const lock = `${recordFile(root)}.lock`;
  writeFileSync(lock, 'test', { flag: 'wx' });
  const code = `import { claim, self } from ${JSON.stringify(mod)}; console.log(claim(${JSON.stringify(root)}, self()).claimed);`;
  const child = spawn(process.execPath, ['--input-type=module', '-e', code], { stdio: ['ignore', 'pipe', 'inherit'] });
  const out = new Promise<string>((r) => child.stdout.once('data', (d) => r(String(d).trim())));
  let early = false;
  void out.then(() => (early = true));
  await new Promise((r) => setTimeout(r, 500));
  expect(early, 'the takeover waits for the lock').toBe(false);
  // Meanwhile a live process (this one) has claimed the worktree.
  writeFileSync(recordFile(root), JSON.stringify({ holder: self() }));
  rmSync(lock);
  expect(await out).toBe('false');
  expect(readRecord(root)?.holder.pid).toBe(process.pid);
});
