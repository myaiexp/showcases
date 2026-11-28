// g2 example: normalizeY: stocks rebased to their start
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "normalizeY: stocks rebased to their start",
  summary:
    'Four indices on one scale as growth since the first day. normalizeY with basis first and groupBy color divides each series by its own first value.',
  section: "Transform",
  tags: ['normalizeY', 'basis', 'groupBy', 'first'],
  docs: [
    'repo/site/docs/manual/core/transform/normalizeY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
