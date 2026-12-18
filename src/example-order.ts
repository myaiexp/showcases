// Gallery order of examples: showcases, then docs sections, then lead examples, then title

import { SHOWCASES } from './types.ts';

interface Orderable {
  slug: string;
  title: string;
  section: string;
}

interface OrderRules {
  sections: readonly string[];
  lead?: readonly string[];
}

/**
 * Sorts showcases first, then by the package's `sections` (a section it does not list goes last), then within a
 * section puts the slugs in `lead` first, in `lead` order, then the rest by title.
 */
export function sortExamples<T extends Orderable>(pkg: OrderRules, entries: readonly T[]): T[] {
  const rank = (list: readonly string[], value: string): number => {
    const i = list.indexOf(value);
    return i === -1 ? list.length : i;
  };
  const sections = [SHOWCASES, ...pkg.sections];
  const lead = pkg.lead ?? [];
  return [...entries].sort(
    (a, b) =>
      rank(sections, a.section) - rank(sections, b.section) ||
      rank(lead, a.slug) - rank(lead, b.slug) ||
      a.title.localeCompare(b.title),
  );
}
