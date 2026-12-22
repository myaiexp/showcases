// Discovers packages and examples from the packages/ tree (no hand-kept list)
import { type ExampleEntry, toEntry } from './example-entry.ts';
import { sortExamples } from './example-order.ts';
import type { ComparisonDef, DocsManifest, ExampleKind, ExampleMeta, Mount, PackageDef, ShowcaseMeta } from './types.ts';

export type { ExampleEntry } from './example-entry.ts';

export interface PackageEntry extends PackageDef {
  slug: string;
  /** Reference examples (meta.ts). */
  exampleCount: number;
  /** Showcases (showcase.ts), the package's primary content. */
  showcaseCount: number;
}

export interface SourceFile {
  name: string;
  code: string;
}

// Globs must be literal for Vite. Paths are absolute from the project root.
const packageModules = import.meta.glob<PackageDef>('/packages/*/package.ts', {
  eager: true,
  import: 'default',
});
// Lazy: home only needs the keys (counts); vite.config groups each package's metas
// into one chunk so opening a package is one request. The kind is the file name, so a
// showcase is found from the keys alone, without loading any meta.
const metaLoaders = import.meta.glob<ExampleMeta>('/packages/*/examples/*/meta.ts', {
  import: 'default',
});
const showcaseLoaders = import.meta.glob<ShowcaseMeta>('/packages/*/examples/*/showcase.ts', {
  import: 'default',
});
const loadersByKind: readonly [ExampleKind, Record<string, () => Promise<ExampleMeta | ShowcaseMeta>>][] = [
  ['showcase', showcaseLoaders],
  ['reference', metaLoaders],
];
const mountLoaders = import.meta.glob<Mount>('/packages/*/examples/*/main.ts', {
  import: 'default',
});
const sourceLoaders = import.meta.glob<string>(
  [
    '/packages/*/examples/*/*.ts',
    '/packages/*/examples/*/*.tsx',
    '/packages/*/examples/*/*.css',
    // A package compiled from C to WebAssembly (raylib) shows the C that was compiled.
    '/packages/*/examples/*/*.c',
    '/packages/*/examples/*/*.h',
    '/packages/*/examples/*/*.glsl',
    // A package whose examples are HTML documents (HyperFrames compositions) shows that HTML.
    '/packages/*/examples/*/*.html',
  ],
  { query: '?raw', import: 'default' },
);

/** `/packages/<pkg>/…` → `<pkg>`; `/packages/<pkg>/examples/<ex>/…` → `[pkg, ex]`. */
export function slugsOf(path: string): { pkg: string; example: string | undefined } {
  const parts = path.split('/');
  const pkg = parts[2] ?? '';
  return { pkg, example: parts[3] === 'examples' ? parts[4] : undefined };
}

function countByPackage(loaders: Record<string, unknown>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const path of Object.keys(loaders)) {
    const { pkg } = slugsOf(path);
    counts.set(pkg, (counts.get(pkg) ?? 0) + 1);
  }
  return counts;
}

const counts = countByPackage(metaLoaders);
const showcaseCounts = countByPackage(showcaseLoaders);

export const packages: readonly PackageEntry[] = Object.entries(packageModules).map(
  ([path, def]) => {
    const slug = slugsOf(path).pkg;
    return { ...def, slug, exampleCount: counts.get(slug) ?? 0, showcaseCount: showcaseCounts.get(slug) ?? 0 };
  },
);

export function findPackage(slug: string): PackageEntry | undefined {
  return packages.find((p) => p.slug === slug);
}

/** Loads every showcase's and reference example's metadata for one package, in gallery order (`sortExamples`). */
export async function loadExamples(pkg: PackageEntry): Promise<ExampleEntry[]> {
  const prefix = `/packages/${pkg.slug}/examples/`;
  const entries = await Promise.all(
    loadersByKind.flatMap(([kind, loaders]) =>
      Object.entries(loaders)
        .filter(([path]) => path.startsWith(prefix))
        .map(async ([path, load]) => toEntry(pkg.slug, slugsOf(path).example ?? '', await load(), kind)),
    ),
  );
  return sortExamples(pkg, entries);
}

/**
 * One package's showcase titles in gallery order. Loads only its showcase metadata (the
 * `showcases-<pkg>` chunk), never the reference metas, so the home page can list them cheaply.
 */
export async function loadShowcaseTitles(pkg: PackageEntry): Promise<string[]> {
  const prefix = `/packages/${pkg.slug}/examples/`;
  const entries = await Promise.all(
    Object.entries(showcaseLoaders)
      .filter(([path]) => path.startsWith(prefix))
      .map(async ([path, load]) => toEntry(pkg.slug, slugsOf(path).example ?? '', await load(), 'showcase')),
  );
  return sortExamples(pkg, entries).map((e) => e.title);
}

export function loadMount(pkg: string, example: string): Promise<Mount> {
  const load = mountLoaders[`/packages/${pkg}/examples/${example}/main.ts`];
  if (!load) return Promise.reject(new Error(`No example ${pkg}/${example}`));
  return load();
}

const manifestLoaders = import.meta.glob<DocsManifest>('/packages/*/docs/MANIFEST.json', {
  import: 'default',
});
const comparisonLoaders = import.meta.glob<ComparisonDef>('/packages/*/comparisons/*.ts', {
  import: 'default',
});

/** The package's vendored-docs manifest, or an empty one if docs are not vendored yet. */
export async function loadManifest(pkg: string): Promise<DocsManifest> {
  const load = manifestLoaders[`/packages/${pkg}/docs/MANIFEST.json`];
  return load ? load() : { fetched: null, sources: [], files: {} };
}

export async function loadComparisons(pkg: string): Promise<ComparisonDef[]> {
  const prefix = `/packages/${pkg}/comparisons/`;
  const defs = await Promise.all(
    Object.entries(comparisonLoaders)
      .filter(([path]) => path.startsWith(prefix))
      .map(([, load]) => load()),
  );
  return defs.sort((a, b) => a.title.localeCompare(b.title));
}

/** Where a file comes in the source list; a name not listed comes between main.ts and the metadata. */
const SOURCE_RANK: Record<string, number> = { 'main.c': 0, 'composition.html': 0, 'main.ts': 1, 'meta.ts': 3, 'showcase.ts': 3 };

/**
 * Every source file of one example, its metadata (meta.ts or showcase.ts) last. First comes what the example is about: main.c
 * (the compiled program) or composition.html (the played composition), then main.ts.
 */
export async function loadSources(pkg: string, example: string): Promise<SourceFile[]> {
  const prefix = `/packages/${pkg}/examples/${example}/`;
  const files = await Promise.all(
    Object.entries(sourceLoaders)
      .filter(([path]) => path.startsWith(prefix))
      .map(async ([path, load]) => ({ name: path.slice(prefix.length), code: await load() })),
  );
  const rank = (name: string): number => SOURCE_RANK[name] ?? 2;
  return files.sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
}
