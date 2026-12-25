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
// One lazy module per package holding all its metadata, './examples/<ex>/meta.ts' → meta
// (scripts/vite/package-metadata.ts), so opening a package is two requests whatever its size.
// Showcases are apart because the home page lists their titles and needs no reference metas.
const metaLoaders = import.meta.glob<Record<string, ExampleMeta>>('/packages/*/package.ts', {
  query: '?metas',
  import: 'default',
});
const showcaseLoaders = import.meta.glob<Record<string, ShowcaseMeta>>('/packages/*/package.ts', {
  query: '?showcases',
  import: 'default',
});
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

// The kind is the file name, so counting takes the source paths alone and loads no metadata.
const counts = countByPackage(sourceLoaders, 'meta.ts');
const showcaseCounts = countByPackage(sourceLoaders, 'showcase.ts');

export const packages: readonly PackageEntry[] = Object.entries(packageModules).map(
  ([path, def]) => {
    const slug = slugsOf(path).pkg;
    return { ...def, slug, exampleCount: counts.get(slug) ?? 0, showcaseCount: showcaseCounts.get(slug) ?? 0 };
  },
);

export function findPackage(slug: string): PackageEntry | undefined {
  return packages.find((p) => p.slug === slug);
}

/** One package's metadata of one kind, unsorted. */
async function loadKind(
  pkg: string,
  kind: ExampleKind,
  loaders: Record<string, () => Promise<Record<string, ExampleMeta | ShowcaseMeta>>>,
): Promise<ExampleEntry[]> {
  const metas = (await loaders[`/packages/${pkg}/package.ts`]?.()) ?? {};
  // './examples/<ex>/meta.ts'
  return Object.entries(metas).map(([path, meta]) => toEntry(pkg, path.split('/')[2] ?? '', meta, kind));
}

/** Loads every showcase's and reference example's metadata for one package, in gallery order (`sortExamples`). */
export async function loadExamples(pkg: PackageEntry): Promise<ExampleEntry[]> {
  const kinds = await Promise.all([loadShowcases(pkg), loadKind(pkg.slug, 'reference', metaLoaders)]);
  return sortExamples(pkg, kinds.flat());
}

const loadShowcases = async (pkg: PackageEntry): Promise<ExampleEntry[]> =>
  pkg.showcaseCount > 0 ? loadKind(pkg.slug, 'showcase', showcaseLoaders) : [];

/**
 * One package's showcase titles in gallery order. Loads only its showcase metadata, never the
 * reference metas, so the home page can list them cheaply.
 */
export async function loadShowcaseTitles(pkg: PackageEntry): Promise<string[]> {
  return sortExamples(pkg, await loadShowcases(pkg)).map((e) => e.title);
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
