// Discovers packages and examples from the packages/ tree (no hand-kept list)
import { type ExampleEntry, toEntry } from './example-entry.ts';
import { sortExamples } from './example-order.ts';
import { countByPackage, manifestFrom, mountFrom, slugsOf, sortSources, type SourceFile } from './registry-paths.ts';
import type { ComparisonDef, DocsManifest, ExampleKind, ExampleMeta, Mount, PackageDef, ShowcaseMeta } from './types.ts';

export type { ExampleEntry } from './example-entry.ts';
export type { SourceFile } from './registry-paths.ts';

export interface PackageEntry extends PackageDef {
  slug: string;
  /** Reference examples (meta.ts). */
  exampleCount: number;
  /** Showcases (showcase.ts), the package's primary content. */
  showcaseCount: number;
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
  return mountFrom(mountLoaders, pkg, example);
}

const manifestLoaders = import.meta.glob<DocsManifest>('/packages/*/docs/MANIFEST.json', {
  import: 'default',
});
const comparisonLoaders = import.meta.glob<ComparisonDef>('/packages/*/comparisons/*.ts', {
  import: 'default',
});

/** The package's vendored-docs manifest, or an empty one if docs are not vendored yet. */
export function loadManifest(pkg: string): Promise<DocsManifest> {
  return manifestFrom(manifestLoaders, pkg);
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

/** Every source file of one example, in reading order (`sortSources`). */
export async function loadSources(pkg: string, example: string): Promise<SourceFile[]> {
  const prefix = `/packages/${pkg}/examples/${example}/`;
  const files = await Promise.all(
    Object.entries(sourceLoaders)
      .filter(([path]) => path.startsWith(prefix))
      .map(async ([path, load]) => ({ name: path.slice(prefix.length), code: await load() })),
  );
  return sortSources(files);
}
