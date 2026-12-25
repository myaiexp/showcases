// The dev server's dependency scan starts from the app's HTML, never from vendored docs
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { optimizeDeps, resolveConfig } from 'vite';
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

it('finds what an example imports, though the app reaches examples through modules the scan does not run', async () => {
  const entry = 'src/dev/scan-examples.ts';
  expect(isEntry(entry)).toBe(true);
  const root = mkdtempSync(path.join(tmpdir(), 'showcases-scan-'));
  const write = (rel: string, text: string): void => {
    mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    writeFileSync(path.join(root, rel), text);
  };
  try {
    write(entry, readFileSync(path.join(ROOT, entry), 'utf8'));
    write('packages/alpha/examples/one/main.ts', "import { lib } from 'some-lib';\nexport default () => lib;\n");
    write('node_modules/some-lib/package.json', '{ "name": "some-lib", "version": "1.0.0", "type": "module", "main": "index.js" }');
    write('node_modules/some-lib/index.js', 'export const lib = 1;\n');
    const config = await resolveConfig({ configFile: false, root, logLevel: 'silent', optimizeDeps: { entries: [entry] } }, 'serve');
    expect(Object.keys((await optimizeDeps(config, true)).optimized)).toEqual(['some-lib']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
