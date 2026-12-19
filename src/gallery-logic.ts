// Pure filter and sort rules for the home page's package list

import type { PackageEntry } from './registry.ts';

export const SORTS = {
  featured: 'Showcases first',
  newest: 'Newest',
  name: 'Name',
  showcases: 'Most showcases',
  examples: 'Most reference examples',
} as const;
export type SortKey = keyof typeof SORTS;

export const ALL = 'All';

export function filterPackages(
  list: readonly PackageEntry[],
  category: string,
  query: string,
): PackageEntry[] {
  const q = query.trim().toLowerCase();
  return list.filter(
    (p) =>
      (category === ALL || p.category === category) &&
      (q === '' || `${p.name} ${p.npm ?? ''} ${p.tagline}`.toLowerCase().includes(q)),
  );
}

export function sortPackages(list: readonly PackageEntry[], key: SortKey): PackageEntry[] {
  const byName = (a: PackageEntry, b: PackageEntry): number => a.name.localeCompare(b.name);
  const out = [...list];
  const newest = (a: PackageEntry, b: PackageEntry): number => b.added.localeCompare(a.added) || byName(a, b);
  switch (key) {
    case 'featured':
      // Packages with showcases lead (they are the site's main content), each group newest first.
      return out.sort((a, b) => Number(b.showcaseCount > 0) - Number(a.showcaseCount > 0) || newest(a, b));
    case 'newest':
      return out.sort(newest);
    case 'name':
      return out.sort(byName);
    case 'showcases':
      return out.sort((a, b) => b.showcaseCount - a.showcaseCount || b.exampleCount - a.exampleCount || byName(a, b));
    case 'examples':
      return out.sort((a, b) => b.exampleCount - a.exampleCount || byName(a, b));
  }
}

/** Categories that have at least one package, in the canonical order, with "All" first. */
export function usedCategories(
  list: readonly PackageEntry[],
  canonical: readonly string[],
): string[] {
  const used = new Set<string>(list.map((p) => p.category));
  return [ALL, ...canonical.filter((c) => used.has(c))];
}
