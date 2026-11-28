// g2 example: sortY: order rows by size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "sortY: order rows by size",
  summary:
    'Cities as rows of a dot plot, ordered by the size of their dots. sortY sorts the y categories by another channel, here size, and slice can keep the top few.',
  section: "Transform",
  tags: ['sortY', 'by', 'reverse', 'slice'],
  docs: [
    'repo/site/docs/manual/core/transform/sortY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
