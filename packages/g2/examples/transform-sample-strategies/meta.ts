// g2 example: sample: thinning a long line
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "sample: thinning a long line",
  summary:
    'Five years of Apple prices reduced to a few hundred points. sample takes thresholds (the target size) and a strategy: lttb keeps the shape, max or min keep the peaks.',
  section: "Transform",
  tags: ['sample', 'strategy', 'thresholds', 'lttb', 'groupBy'],
  docs: [
    'repo/site/docs/manual/core/transform/sample.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
