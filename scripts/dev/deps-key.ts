// What decides a worktree's dependency bundle, and a marker of the key it was made for
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { readExtraDeps } from './extra-deps.ts';

/**
 * Why a key of our own: Vite checks a bundle against the lockfile and its config hash, but
 * a bundle left by a server that found dependencies page by page passes that check while
 * missing most of them. The launcher bundles afresh whenever this key and the marker differ,
 * so a marked bundle always came from a full scan.
 *
 * Bundles are not shared between worktrees: Vite's config hash includes the absolute root,
 * and the bundle imports some CSS (Monaco's) by absolute path into the worktree that made it.
 */

/** What pnpm last installed here. Vite's own hash reads this file, not pnpm-lock.yaml. */
const INSTALLED_LOCKFILE = path.join('node_modules', '.pnpm', 'lock.yaml');

/**
 * Files whose content decides the bundle. Plugins count: the scan resolves through them. The
 * root pnpm-lock.yaml does not: until pnpm install has run, a pulled one changes nothing that
 * could be bundled, and a key that ignored the install after it kept a bundle Vite rejects.
 */
export function keyInputs(root: string): string[] {
  const pluginDir = path.join(root, 'scripts', 'vite');
  const plugins = existsSync(pluginDir)
    ? readdirSync(pluginDir)
        .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
        .sort()
        .map((f) => path.join('scripts', 'vite', f))
    : [];
  return [INSTALLED_LOCKFILE, 'vite.config.ts', ...plugins];
}

/** The key inputs, plus what this worktree's server found at run time. */
export function depsKey(root: string): string {
  const hash = createHash('sha256');
  for (const rel of keyInputs(root)) {
    hash.update(`${rel}\0`);
    hash.update(readFileSync(path.join(root, rel)));
    hash.update('\0');
  }
  hash.update(`extra\0${readExtraDeps(root).join('\0')}`);
  return hash.digest('hex').slice(0, 16);
}

const viteCache = (root: string): string => path.join(root, 'node_modules', '.vite');
/** Outside deps/, which Vite replaces whole when it bundles. */
const markerFile = (root: string): string => path.join(viteCache(root), 'showcases-deps-key');

export function writeMarker(root: string, key: string): void {
  mkdirSync(viteCache(root), { recursive: true });
  writeFileSync(markerFile(root), `${key}\n`);
}

export function clearMarker(root: string): void {
  rmSync(markerFile(root), { force: true });
}

/** This worktree's bundle was made for `key` and Vite's metadata is still there. */
export function isPrepared(root: string, key: string): boolean {
  if (!existsSync(path.join(viteCache(root), 'deps', '_metadata.json'))) return false;
  try {
    return readFileSync(markerFile(root), 'utf8').trim() === key;
  } catch {
    return false;
  }
}
