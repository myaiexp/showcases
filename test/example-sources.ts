// Reads every example's .ts files of one package, for tests that scan example code
import { readdirSync, readFileSync } from 'node:fs';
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

