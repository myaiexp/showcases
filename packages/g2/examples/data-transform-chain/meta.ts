// g2 example: A chain of data transforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A chain of data transforms",
  summary:
    'filter, map, sortBy and slice chained in one data.transform array: the eight wettest days, each step feeding the next in order.',
  section: "Data",
  tags: ['data', 'transform', 'filter', 'map', 'sortBy', 'slice'],
  docs: [
    'repo/site/docs/manual/core/data/overview.en.md',
    'repo/site/docs/manual/core/data/filter.en.md',
    'repo/site/docs/manual/core/data/map.en.md',
    'repo/site/docs/manual/core/data/sortBy.en.md',
    'repo/site/docs/manual/core/data/slice.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
