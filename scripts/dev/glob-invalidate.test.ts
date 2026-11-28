// Dev server: a file added while a glob owner is mid-transform still reaches its glob
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, type Plugin, type ViteDevServer } from 'vite';
import { afterEach, beforeEach, expect, it } from 'vitest';

const CONFIG = fileURLToPath(new URL('../../vite.config.ts', import.meta.url));

let root: string;
let server: ViteDevServer;
/** Resolves the held transform of owner.ts; set while one is held. */
let release: (() => void) | undefined;
let held: Promise<void>;
let entered: () => void;

function write(rel: string, text: string): string {
  const file = path.join(root, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
  return file;
}

async function until(test: () => boolean, what: string, ms = 3000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 20));
  }
}

/** Holds owner.ts's transform after the glob has been expanded, as a slow request would. */
const gate: Plugin = {
  name: 'test-gate',
  enforce: 'post',
  async transform(_code, id) {
    if (!id.endsWith('/src/owner.ts') || !release) return;
    entered();
    await held;
  },
};

beforeEach(async () => {
  root = mkdtempSync(path.join(tmpdir(), 'showcases-glob-'));
  write('index.html', '<!doctype html>');
  write('src/owner.ts', "export const items = import.meta.glob('/items/*.ts');\n");
  write('items/a.ts', 'export default 1;');
  server = await createServer({
    configFile: CONFIG,
    root,
    logLevel: 'silent',
    server: { watch: {} },
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [gate],
  });
  await new Promise((r) => setTimeout(r, 300));
});

afterEach(async () => {
  release?.();
  await server.close();
  rmSync(root, { recursive: true, force: true });
});

it('does not cache a glob owner transformed before a matching file was added', async () => {
  const env = server.environments.client;
  const enteredGate = new Promise<void>((r) => (entered = r));
  held = new Promise<void>((r) => (release = r));
  const first = env.transformRequest('/src/owner.ts');
  await enteredGate;

  write('items/b.ts', 'export default 2;');
  const mod = await env.moduleGraph.getModuleByUrl('/src/owner.ts');
  await until(() => (mod?.lastHMRTimestamp ?? 0) > 0, "the add's hot update");

  release?.();
  release = undefined;
  expect((await first)?.code).not.toContain('/items/b.ts');
  const again = await env.transformRequest('/src/owner.ts');
  expect(again?.code).toContain('/items/b.ts');
});
