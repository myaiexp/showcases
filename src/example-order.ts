// Gallery order of examples: docs section, then lead examples, then title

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
 * Sorts by the package's `sections` (a section it does not list goes last), then within a
 * section puts the slugs in `lead` first, in `lead` order, then the rest by title.
 */
export function sortExamples<T extends Orderable>(pkg: OrderRules, entries: readonly T[]): T[] {
  const rank = (list: readonly string[], value: string): number => {
    const i = list.indexOf(value);
    return i === -1 ? list.length : i;
  };
  const lead = pkg.lead ?? [];
  return [...entries].sort(
    (a, b) =>
      rank(pkg.sections, a.section) - rank(pkg.sections, b.section) ||
      rank(lead, a.slug) - rank(lead, b.slug) ||
      a.title.localeCompare(b.title),
  );
}
