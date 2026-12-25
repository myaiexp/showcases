// What the registry works out from file paths, over loader maps it is handed (no globs here)
import type { DocsManifest, Mount } from './types.ts';

export interface SourceFile {
  name: string;
  code: string;
}

/** What a lazy `import.meta.glob` returns: a loader per absolute path. */
type Loaders<T> = Readonly<Record<string, () => Promise<T>>>;

/** `/packages/<pkg>/…` → `<pkg>`; `/packages/<pkg>/examples/<ex>/…` → `[pkg, ex]`. */
export function slugsOf(path: string): { pkg: string; example: string | undefined } {
  const parts = path.split('/');
  const pkg = parts[2] ?? '';
  return { pkg, example: parts[3] === 'examples' ? parts[4] : undefined };
}

/** How many `/packages/<pkg>/examples/<ex>/<file>` each package has among the paths. */
export function countByPackage(loaders: Readonly<Record<string, unknown>>, file: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const path of Object.keys(loaders)) {
    if (!path.endsWith(`/${file}`)) continue;
    const { pkg } = slugsOf(path);
    counts.set(pkg, (counts.get(pkg) ?? 0) + 1);
  }
  return counts;
}

/** Loads one example's mount; rejects when there is no such example. */
export function mountFrom(loaders: Loaders<Mount>, pkg: string, example: string): Promise<Mount> {
  const load = loaders[`/packages/${pkg}/examples/${example}/main.ts`];
  if (!load) return Promise.reject(new Error(`No example ${pkg}/${example}`));
  return load();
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
