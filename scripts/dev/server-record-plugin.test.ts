// Dev server: records its URL in the worktree's claim, and a second raw Vite defers to it
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createServer, type ViteDevServer } from 'vite';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { serverRecord } from './server-record-plugin.ts';
import { claim, readRecord, self } from './server-record.ts';

let root: string;
const servers: ViteDevServer[] = [];

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'showcases-record-plugin-'));
  writeFileSync(path.join(root, 'index.html'), '<!doctype html>');
});
afterEach(async () => {
  for (const s of servers.splice(0)) await s.close();
  rmSync(root, { recursive: true, force: true });
});

async function serve(launcherPid: number | null, exit: (code: number) => void = () => {}): Promise<ViteDevServer> {
  const server = await createServer({
    configFile: false,
    root,
    logLevel: 'silent',
    server: { port: 0, host: '127.0.0.1', watch: {} },
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [serverRecord({ enabled: true, root, launcherPid, exit })],
  });
  servers.push(server);
  return server;
}

async function listening(server: ViteDevServer): Promise<number> {
  await server.listen();
  return (server.httpServer!.address() as { port: number }).port;
}

it("adds the server's URL to the launcher's claim once it listens", async () => {
  claim(root, self());
  const port = await listening(await serve(process.pid));
  await expect.poll(() => readRecord(root)?.url).toBe(`http://localhost:${port}/`);
  expect(readRecord(root)?.server?.pid).toBe(process.pid);
});

it('claims the worktree as raw Vite, and gives the claim up on close', async () => {
  const server = await serve(null);
  const port = await listening(server);
  await expect.poll(() => readRecord(root)?.url).toBe(`http://localhost:${port}/`);
  await server.close();
  servers.length = 0;
  expect(readRecord(root)).toBeNull();
});

it('keeps the claim and records the new URL when raw Vite restarts in process', async () => {
  const exits: number[] = [];
  const server = await serve(null, (code) => exits.push(code));
  await listening(server);
  await server.restart();
  servers[0] = server;
  const port = (server.httpServer!.address() as { port: number }).port;
  await expect.poll(() => readRecord(root)?.url).toBe(`http://localhost:${port}/`);
  expect(exits).toEqual([]);
});

it('exits a second raw Vite where a live process holds the claim', async () => {
  // A live holder that is not this process: the test runner's parent stands in.
  claim(root, { pid: process.ppid, start: null });
  const exits: number[] = [];
  await serve(null, (code) => exits.push(code));
  expect(exits).toEqual([1]);
  expect(readRecord(root)?.holder.pid).toBe(process.ppid);
});
