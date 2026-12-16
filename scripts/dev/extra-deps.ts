// Dependencies the dev server found at run time, for the next bundle to include
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Why this exists: the startup scan sees what the app's HTML reaches when the server
 * starts. An import written later (a new example's three/addons/… subpath) or one the
 * scan cannot follow (inside a worker) is found by the running server, which would bundle
 * every dependency again inside itself. Under pnpm dev it records the id here and exits
 * instead (scripts/dev/bundle-guard.ts); vite.config.ts lists these in
 * optimizeDeps.include, so the bundle pnpm dev makes next has them, scan or not.
 *
 * Per worktree (node_modules/.vite), and part of the bundle's key (deps-key.ts).
 */

export const extraDepsFile = (root: string): string =>
  path.join(root, 'node_modules', '.vite', 'showcases-extra-deps.json');

export function readExtraDeps(root: string): string[] {
  const file = extraDepsFile(root);
  if (!existsSync(file)) return [];
  try {
    const ids: unknown = JSON.parse(readFileSync(file, 'utf8'));
    if (Array.isArray(ids) && ids.every((id) => typeof id === 'string')) return ids;
  } catch {
    // Reported below with the malformed case.
  }
  console.warn(`${file} is not a JSON list of ids: ignoring it (the server will find those dependencies again)`);
  return [];
}

export function addExtraDep(root: string, id: string): void {
  const ids = [...new Set([...readExtraDeps(root), id])].sort();
  mkdirSync(path.dirname(extraDepsFile(root)), { recursive: true });
  writeFileSync(extraDepsFile(root), `${JSON.stringify(ids, null, 2)}\n`);
}
