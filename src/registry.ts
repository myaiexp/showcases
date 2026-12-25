// Discovers packages and examples from the packages/ tree (no hand-kept list)
import counts from 'virtual:example-counts';
import { type ExampleEntry, toEntry } from './example-entry.ts';
import { sortExamples } from './example-order.ts';
import { type Loaders, manifestFrom, mountFrom, packageOf, sortSources, type SourceFile, sourcesFrom } from './registry-paths.ts';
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
// Everything below is one lazy module per package (scripts/vite/package-modules.ts), so what loads
// with the app does not grow with the number of examples. Keys inside are './examples/<ex>/<file>'.
// Showcases' metadata is apart because the home page lists their titles and needs no reference metas.
const metaLoaders = import.meta.glob<Record<string, ExampleMeta>>('/packages/*/package.ts', {
  query: '?metas',
  import: 'default',
});
const showcaseLoaders = import.meta.glob<Record<string, ShowcaseMeta>>('/packages/*/package.ts', {
  query: '?showcases',
  import: 'default',
});
const mountLoaders = import.meta.glob<Loaders<Mount>>('/packages/*/package.ts', {
  query: '?mounts',
  import: 'default',
});
const sourceLoaders = import.meta.glob<Loaders<string>>('/packages/*/package.ts', {
  query: '?sources',
  import: 'default',
});

export const packages: readonly PackageEntry[] = Object.entries(packageModules).map(
  ([path, def]) => {
    const slug = packageOf(path);
    return { ...def, slug, exampleCount: counts[slug]?.reference ?? 0, showcaseCount: counts[slug]?.showcase ?? 0 };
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

/** What one of the per-package modules holds, or nothing for a package that does not exist. */
async function ofPackage<T>(loaders: Loaders<Loaders<T>>, pkg: string): Promise<Loaders<T>> {
  return (await loaders[`/packages/${pkg}/package.ts`]?.()) ?? {};
}

export async function loadMount(pkg: string, example: string): Promise<Mount> {
  return mountFrom(await ofPackage(mountLoaders, pkg), pkg, example);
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
  return sortSources(await sourcesFrom(await ofPackage(sourceLoaders, pkg), example));
}
