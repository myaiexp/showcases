// g2 example: jitterX: a strip plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "jitterX: a strip plot",
  summary:
    'Penguin body mass by species as points jittered sideways inside their column. jitterX moves points along x only, so heights stay true; random swaps in a seeded generator.',
  section: "Transform",
  tags: ['jitterX', 'sortX', 'padding', 'random'],
  docs: [
    'repo/site/docs/manual/core/transform/jitterX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
