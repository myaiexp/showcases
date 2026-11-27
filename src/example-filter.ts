// Pure search and section filter rules for a package page's examples

import type { ExampleEntry } from './registry.ts';

export const ALL_SECTIONS = 'All sections';

export interface ExampleFilter {
  query: string;
  section: string;
}

/** Text a query searches: tags hold API names, so `cornerRadius` finds its examples. */
function haystack(e: ExampleEntry): string {
  return `${e.title} ${e.summary} ${e.slug} ${e.section} ${e.tags.join(' ')}`.toLowerCase();
}

/** Examples in the chosen section whose text holds every whitespace-separated query term. */
export function filterExamples(list: readonly ExampleEntry[], { query, section }: ExampleFilter): ExampleEntry[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((e) => {
    if (section !== ALL_SECTIONS && e.section !== section) return false;
    if (terms.length === 0) return true;
    const text = haystack(e);
    return terms.every((t) => text.includes(t));
  });
}

/** Sections that have at least one example, in docs order, with "All sections" first. */
export function usedSections(list: readonly ExampleEntry[], order: readonly string[]): string[] {
  const used = new Set(list.map((e) => e.section));
  return [ALL_SECTIONS, ...order.filter((s) => used.has(s))];
}
