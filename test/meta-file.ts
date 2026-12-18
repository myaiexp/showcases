// Finds an example folder's metadata file: meta.ts (reference) or showcase.ts (showcase)
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { META_FILE } from '../src/example-entry.ts';
import type { ExampleKind } from '../src/types.ts';

export const META_FILES: readonly string[] = Object.values(META_FILE);

/** True for a metadata file name: it holds no running code, so code scans skip it. */
export const isMetaFile = (name: string): boolean => META_FILES.includes(name.split('/').pop() ?? name);

/** The folder's one metadata file and the kind it makes the example; throws on none or both. */
export function metaFileOf(exampleDir: string): { path: string; kind: ExampleKind } {
  const found = (Object.entries(META_FILE) as [ExampleKind, string][]).filter(([, f]) => existsSync(join(exampleDir, f)));
  if (found.length !== 1) {
    throw new Error(`${exampleDir} must hold exactly one of ${META_FILES.join(', ')}; found ${found.length}`);
  }
  const [kind, file] = found[0]!;
  return { path: join(exampleDir, file), kind };
}
