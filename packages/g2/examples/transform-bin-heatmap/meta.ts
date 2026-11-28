// g2 example: bin: a two-dimensional histogram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "bin: a two-dimensional histogram",
  summary:
    'Movie ratings from two sources binned on both axes into a heatmap. The bin transform counts the movies in each cell, and thresholdsX and thresholdsY set the grid size.',
  section: "Transform",
  tags: ['bin', 'thresholdsX', 'thresholdsY', 'rect', 'color'],
  docs: [
    'repo/site/docs/manual/core/transform/bin.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
