// Reads the example code and pages of one package, for tests that scan them
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isMetaFile } from './meta-file.ts';

/**
 * Every .ts file of every example of `pkg`, as [example/file, source]. Metadata files (meta.ts,
 * showcase.ts) are left out: they hold no running code.
 */
export function exampleSources(pkg: string): [string, string][] {
  const root = join(import.meta.dirname, '../packages', pkg, 'examples');
  const out: [string, string][] = [];
  for (const slug of readdirSync(root)) {
    let files: string[];
    try {
      files = readdirSync(join(root, slug));
    } catch {
      continue;
    }
    for (const f of files) {
      if (f.endsWith('.ts') && !isMetaFile(f)) out.push([`${slug}/${f}`, readFileSync(join(root, slug, f), 'utf8')]);
    }
  }
  return out;
}

/** The files under `dirs` of a package that `wanted` picks, at any depth but not in a build/ folder, as [path, source]. */
function filesUnder(pkg: string, dirs: string[], wanted: (path: string) => boolean): [string, string][] {
  const root = join(import.meta.dirname, '../packages', pkg);
  const out: [string, string][] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (entry.name !== 'build') walk(path);
      } else if (wanted(path)) {
        out.push([path, readFileSync(join(root, path), 'utf8')]);
      }
    }
  };
  for (const dir of dirs) if (existsSync(join(root, dir))) walk(dir);
  return out;
}

/**
 * Every .ts, .tsx and .css file under a package's examples/ and shared/, at any depth, as [path in
 * the package, source]. Metadata files are left out, and so are type declarations and raylib's
 * compiled build/ folders.
 */
export const packageSources = (pkg: string): [string, string][] =>
  filesUnder(pkg, ['examples', 'shared'], (path) => /\.(ts|tsx|css)$/.test(path) && !path.endsWith('.d.ts') && !isMetaFile(path));

/**
 * Every .html file of a package, as [path in the package, source]: the pages its examples run in.
 * HyperFrames' examples are left out. They are compositions that name jsDelivr as its docs do, the
 * stage swaps those addresses for bundled files, and test/hyperframes-offline.test.ts checks them.
 */
export const packagePages = (pkg: string): [string, string][] =>
  filesUnder(pkg, pkg === 'hyperframes' ? ['shared'] : ['examples', 'shared'], (path) => path.endsWith('.html'));
