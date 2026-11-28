// g2 example: jitterY: a horizontal strip plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "jitterY: a horizontal strip plot",
  summary:
    'Horsepower by cylinder count with the points jittered vertically inside each row. jitterY keeps the horsepower exact and only spreads y.',
  section: "Transform",
  tags: ['jitterY', 'sortY', 'padding'],
  docs: [
    'repo/site/docs/manual/core/transform/jitterY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
