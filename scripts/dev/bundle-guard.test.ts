// Under pnpm dev, nothing makes the server bundle dependencies inside itself
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { ViteDevServer } from 'vite';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { bundleGuard, EXIT_NEW_DEPENDENCY, EXIT_RESTART } from './bundle-guard.ts';
import { readExtraDeps } from './extra-deps.ts';

let root: string;
let exits: number[];
let registered: string[];
let restarts: number;
let optimizer: {
  metadata: { optimized: Record<string, object>; chunks: Record<string, object>; discovered: Record<string, object> };
  registerMissingImport: (id: string, resolved: string) => object;
};
let server: { restart: () => Promise<void> };

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'bundle-guard-'));
  exits = [];
  registered = [];
  restarts = 0;
  optimizer = {
    metadata: { optimized: { three: { id: 'three' } }, chunks: {}, discovered: { marked: { id: 'marked' } } },
    registerMissingImport: (id) => {
      registered.push(id);
      return { id };
    },
  };
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

function install(enabled: boolean): void {
  const plugin = bundleGuard({ enabled, root, exit: (code) => void exits.push(code) });
  const full = {
    environments: { client: { depsOptimizer: optimizer } },
    config: { logger: { warn: () => {} } },
    restart: async () => void restarts++,
  };
  (plugin.configureServer as (s: ViteDevServer) => void)(full as unknown as ViteDevServer);
  server = full;
}

it('records a new dependency and exits before Vite can bundle it', () => {
  install(true);
  expect(() => optimizer.registerMissingImport('three/addons/controls/OrbitControls.js', '/nm/three/OrbitControls.js')).toThrow();
  expect(registered).toEqual([]);
  expect(exits).toEqual([EXIT_NEW_DEPENDENCY]);
  expect(readExtraDeps(root)).toEqual(['three/addons/controls/OrbitControls.js']);
});

it('lets a dependency the bundle has, or Vite already found, through', () => {
  install(true);
  expect(optimizer.registerMissingImport('three', '/nm/three.js')).toEqual({ id: 'three' });
  optimizer.registerMissingImport('marked', '/nm/marked.js');
  expect(registered).toEqual(['three', 'marked']);
  expect(exits).toEqual([]);
});

it('exits instead of restarting in process, where a changed config would bundle', async () => {
  install(true);
  await expect(server.restart()).rejects.toThrow();
  expect(restarts).toBe(0);
  expect(exits).toEqual([EXIT_RESTART]);
});

it('leaves Vite alone outside pnpm dev', async () => {
  install(false);
  optimizer.registerMissingImport('new-dep', '/nm/new-dep.js');
  await server.restart();
  expect(registered).toEqual(['new-dep']);
  expect(restarts).toBe(1);
  expect(exits).toEqual([]);
});
