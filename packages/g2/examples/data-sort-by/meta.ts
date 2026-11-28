// g2 example: Sorting by fields with sortBy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sorting by fields with sortBy",
  summary:
    'Cars sorted by cylinder count and then by weight descending. sortBy takes field names, or [field, ascending] pairs, and breaks ties with the next field.',
  section: "Data",
  tags: ['data', 'transform', 'sortBy', 'fields'],
  docs: [
    'repo/site/docs/manual/core/data/sortBy.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
