// g2 example: Point scale against band scale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Point scale against band scale",
  summary:
    'A grid of cells drawn on a point scale and on a band scale. The point scale puts a category at a position, the band scale gives it a width.',
  section: "Scale",
  tags: ['scale', 'point', 'band', 'cell'],
  docs: [
    'repo/site/docs/manual/core/scale/point.en.md',
    'repo/site/docs/manual/core/scale/overview.en.md',
    'repo/site/docs/manual/core/scale/band.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
