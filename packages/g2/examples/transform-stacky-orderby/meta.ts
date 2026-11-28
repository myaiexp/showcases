// g2 example: stackY: stacking order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "stackY: stacking order",
  summary:
    'An area chart stacked in a chosen order. stackY orderBy decides which series sits at the bottom, reverse flips the stack.',
  section: "Transform",
  tags: ['stackY', 'orderBy', 'reverse', 'maxIndex', 'area'],
  docs: [
    'repo/site/docs/manual/core/transform/stackY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
