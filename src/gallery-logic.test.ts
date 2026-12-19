// Home page filter, search and sort rules
import { describe, expect, it } from 'vitest';
import { ALL, filterPackages, sortPackages, usedCategories } from './gallery-logic.ts';
import type { PackageEntry } from './registry.ts';

const pkg = (
  slug: string,
  category: PackageEntry['category'],
  added: string,
  exampleCount: number,
  showcaseCount = 0,
): PackageEntry => ({
  slug,
  name: slug.toUpperCase(),
  npm: slug,
  tagline: `${slug} tagline`,
  category,
  homepage: 'https://x.test',
  docsUrl: 'https://x.test',
  repo: 'https://x.test',
  added: added as PackageEntry['added'],
  sections: ['Basics'],
  exampleCount,
  showcaseCount,
});

const list = [pkg('b', 'Graphics', '2026-01-02', 5), pkg('a', 'Audio', '2026-03-01', 1), pkg('c', 'Graphics', '2026-02-01', 9)];

describe('gallery logic', () => {
  it('filters by category and query', () => {
    expect(filterPackages(list, 'Graphics', '').map((p) => p.slug)).toEqual(['b', 'c']);
    expect(filterPackages(list, ALL, 'C TAG').map((p) => p.slug)).toEqual(['c']);
  });

  it('sorts newest, by name and by example count', () => {
    expect(sortPackages(list, 'newest').map((p) => p.slug)).toEqual(['a', 'c', 'b']);
    expect(sortPackages(list, 'name').map((p) => p.slug)).toEqual(['a', 'b', 'c']);
    expect(sortPackages(list, 'examples').map((p) => p.slug)).toEqual(['c', 'b', 'a']);
  });

  it('sorts by showcase count, then reference count', () => {
    const withShowcases = [
      pkg('b', 'Graphics', '2026-01-02', 5, 4),
      pkg('a', 'Audio', '2026-03-01', 1, 4),
      pkg('c', 'Graphics', '2026-02-01', 9),
      pkg('d', 'Text', '2026-02-01', 2, 12),
    ];
    expect(sortPackages(withShowcases, 'showcases').map((p) => p.slug)).toEqual(['d', 'b', 'a', 'c']);
  });

  it('puts packages with showcases first by default, each group newest first', () => {
    const mixed = [
      pkg('old-showcase', 'Graphics', '2026-01-01', 5, 2),
      pkg('new-plain', 'Audio', '2026-04-01', 50),
      pkg('new-showcase', 'Text', '2026-03-01', 1, 12),
      pkg('old-plain', 'Graphics', '2026-02-01', 9),
    ];
    expect(sortPackages(mixed, 'featured').map((p) => p.slug)).toEqual([
      'new-showcase',
      'old-showcase',
      'new-plain',
      'old-plain',
    ]);
  });

  it('lists only used categories, canonical order, All first', () => {
    expect(usedCategories(list, ['Animation', 'Graphics', 'Audio'])).toEqual([ALL, 'Graphics', 'Audio']);
  });
});
