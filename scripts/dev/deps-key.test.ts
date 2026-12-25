// What decides a worktree's dependency bundle, and whether it is up to date
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { clearMarker, depsKey, isPrepared, writeMarker } from './deps-key.ts';
import { addExtraDep } from './extra-deps.ts';

let root: string;
/** What pnpm installed: the lockfile Vite's own hash reads. */
const INSTALLED = 'node_modules/.pnpm/lock.yaml';

function write(rel: string, text: string): void {
  const file = path.join(root, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'deps-key-'));
  write('pnpm-lock.yaml', 'lockfileVersion: 9\n');
  write(INSTALLED, 'lockfileVersion: 9\n');
  write('vite.config.ts', 'export default {};\n');
  write('scripts/vite/plugin.ts', 'export const p = 1;\n');
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('depsKey', () => {
  it('changes with the installed lockfile, the config and the vite plugins, not with their tests', () => {
    const base = depsKey(root);
    expect(depsKey(root)).toBe(base);

    write('scripts/vite/plugin.test.ts', 'test');
    expect(depsKey(root)).toBe(base);

    // A pulled lockfile changes nothing on disk until pnpm install has run.
    write('pnpm-lock.yaml', 'lockfileVersion: 9\nx: 1\n');
    expect(depsKey(root)).toBe(base);

    write(INSTALLED, 'lockfileVersion: 9\nx: 1\n');
    const lock = depsKey(root);
    expect(lock).not.toBe(base);

    write('scripts/vite/plugin.ts', 'export const p = 2;\n');
    expect(depsKey(root)).not.toBe(lock);
  });

  it('changes with the dependencies the server found at run time', () => {
    const base = depsKey(root);
    addExtraDep(root, 'three/addons/x.js');
    expect(depsKey(root)).not.toBe(base);
  });
});

describe('isPrepared', () => {
  it('needs both the marker for this key and Vite’s metadata', () => {
    const key = depsKey(root);
    write('node_modules/.vite/deps/_metadata.json', '{}');
    expect(isPrepared(root, key)).toBe(false);
    writeMarker(root, key);
    expect(isPrepared(root, key)).toBe(true);
    expect(isPrepared(root, 'other')).toBe(false);
    rmSync(path.join(root, 'node_modules/.vite/deps/_metadata.json'));
    expect(isPrepared(root, key)).toBe(false);
  });

  it('is false again once the marker is cleared (pnpm dev --force)', () => {
    const key = depsKey(root);
    write('node_modules/.vite/deps/_metadata.json', '{}');
    writeMarker(root, key);
    clearMarker(root);
    expect(isPrepared(root, key)).toBe(false);
    clearMarker(root);
  });
});
