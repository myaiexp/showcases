// g2 example: binX: a histogram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "binX: a histogram",
  summary:
    'Penguin body masses split into bins along x, with y counting the penguins in each. thresholds sets the number of bins.',
  section: "Transform",
  tags: ['binX', 'thresholds', 'y', 'count', 'rect'],
  docs: [
    'repo/site/docs/manual/core/transform/binX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
