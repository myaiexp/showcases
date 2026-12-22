// Checks a package's docs/ folder: pages as fetched, and out of git when the licence says so
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DocsManifest, DocsSourceFile } from '../src/types.ts';

const METADATA = ['SOURCE.json', 'MANIFEST.json', '.gitignore'];
/** The rules scripts/vendor/vendor-package.ts writes. A negation beyond these would let pages back in. */
const IGNORE_RULES = ['*', ...METADATA.map((file) => `!${file}`)];

/** The files git tracks under `dir`, relative to it. */
export function trackedFiles(dir: string): string[] {
  // Under a git hook, inherited GIT_DIR and friends would outrank cwd and name another repo.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
  const out = execFileSync('git', ['ls-files', '-z', '--', '.'], { cwd: dir, env, encoding: 'utf8' });
  return out.split('\0').filter(Boolean).sort();
}

/** What is wrong with a docs folder, one line per file; `tracked` comes from trackedFiles(). */
export function docsProblems(
  docsDir: string,
  source: Pick<DocsSourceFile, 'redistribute'>,
  manifest: Pick<DocsManifest, 'files'>,
  tracked: readonly string[],
): string[] {
  const problems: string[] = [];
  const pages = tracked.filter((file) => !METADATA.includes(file));

  if (!source.redistribute) {
    for (const file of pages) {
      problems.push(`${file}: tracked by git, but the docs licence forbids republishing (git rm --cached it)`);
    }
    if (Object.keys(manifest.files).length > 0 && !ignoresPages(join(docsDir, '.gitignore'))) {
      problems.push(`.gitignore: its rules must be exactly ${IGNORE_RULES.join(' ')} (pnpm vendor-docs writes it)`);
    }
    return problems;
  }

  for (const [file, { sha256 }] of Object.entries(manifest.files)) {
    const path = join(docsDir, file);
    if (!existsSync(path)) problems.push(`${file}: missing`);
    else if (createHash('sha256').update(readFileSync(path)).digest('hex') !== sha256) {
      problems.push(`${file}: differs from the page as fetched (sha256 in MANIFEST.json)`);
    }
  }
  for (const file of pages) {
    if (!Object.hasOwn(manifest.files, file)) problems.push(`${file}: tracked by git but not in MANIFEST.json`);
  }
  return problems;
}

function ignoresPages(path: string): boolean {
  if (!existsSync(path)) return false;
  const rules = readFileSync(path, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
  return rules.join('\n') === IGNORE_RULES.join('\n');
}
