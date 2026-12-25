// What the registry works out from file paths, over loader maps it is handed (no globs here)
import type { DocsManifest, Mount } from './types.ts';

export interface SourceFile {
  name: string;
  code: string;
}

/** What a lazy `import.meta.glob` returns: a loader per path. */
export type Loaders<T> = Readonly<Record<string, () => Promise<T>>>;

/** `/packages/<pkg>/…` → `<pkg>`. */
export const packageOf = (path: string): string => path.split('/')[2] ?? '';

/** Loads one example's mount from its package's loaders; rejects when there is no such example. */
export function mountFrom(loaders: Loaders<Mount>, pkg: string, example: string): Promise<Mount> {
  const load = loaders[`./examples/${example}/main.ts`];
  if (!load) return Promise.reject(new Error(`No example ${pkg}/${example}`));
  return load();
}

/** Loads one example's source files from its package's loaders. */
export function sourcesFrom(loaders: Loaders<string>, example: string): Promise<SourceFile[]> {
  const prefix = `./examples/${example}/`;
  return Promise.all(
    Object.entries(loaders)
      .filter(([path]) => path.startsWith(prefix))
      .map(async ([path, load]) => ({ name: path.slice(prefix.length), code: await load() })),
  );
}

/** Loads one package's vendored-docs manifest, or an empty one if docs are not vendored yet. */
export async function manifestFrom(loaders: Loaders<DocsManifest>, pkg: string): Promise<DocsManifest> {
  const load = loaders[`/packages/${pkg}/docs/MANIFEST.json`];
  return load ? load() : { fetched: null, sources: [], files: {} };
}

/** Where a file comes in the source list; a name not listed comes between main.ts and the metadata. */
const SOURCE_RANK: Record<string, number> = { 'main.c': 0, 'composition.html': 0, 'main.ts': 1, 'meta.ts': 3, 'showcase.ts': 3 };

/**
 * One example's files in reading order, its metadata (meta.ts or showcase.ts) last. First comes what the
 * example is about: main.c (the compiled program) or composition.html (the played composition), then main.ts.
 */
export function sortSources(files: readonly SourceFile[]): SourceFile[] {
  const rank = (name: string): number => SOURCE_RANK[name] ?? 2;
  return [...files].sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
}
