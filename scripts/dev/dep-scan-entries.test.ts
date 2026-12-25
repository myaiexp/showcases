// The dev server's dependency scan starts from the app's HTML, never from vendored docs
import { globSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveConfig } from 'vite';
import { beforeAll, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** Vite's own default when optimizeDeps.entries is unset. */
const VITE_DEFAULT = ['**/*.html'];

let patterns: string[];

/** Vite globs entries with tinyglobby, where a `!` pattern removes what the others matched. */
function isEntry(rel: string): boolean {
  const neg = patterns.filter((p) => p.startsWith('!')).map((p) => p.slice(1));
  const pos = patterns.filter((p) => !p.startsWith('!'));
  return pos.some((p) => path.matchesGlob(rel, p)) && !neg.some((p) => path.matchesGlob(rel, p));
}

beforeAll(async () => {
  const config = await resolveConfig({ root: ROOT, logLevel: 'silent' }, 'serve');
  const entries = config.optimizeDeps.entries;
  patterns = entries === undefined ? VITE_DEFAULT : typeof entries === 'string' ? [entries] : entries;
});

it('leaves HTML in vendored docs out of the scan', () => {
  // One unresolvable import in any entry makes Vite skip the whole startup scan.
  expect(isEntry('packages/niivue/docs/repo/packages/niivue/index.html')).toBe(false);
  const docsHtml = globSync('packages/*/docs/**/*.html', { cwd: ROOT });
  expect(docsHtml.filter(isEntry)).toEqual([]);
});

it('scans the app, the cards page and the packages’ own frames', () => {
  for (const rel of ['index.html', 'dev/cards.html', 'packages/melonjs/shared/frame.html', 'src/stage/frame.html']) {
    expect(isEntry(rel), rel).toBe(true);
  }
});
