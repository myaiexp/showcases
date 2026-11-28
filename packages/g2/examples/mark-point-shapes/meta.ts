// g2 example: Point shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Point shapes',
  summary:
    'The point mark with the shape channel set to each named symbol (point, hollowPoint, diamond, square, triangle, hexagon, cross, plus...); the full view switches shape for a cars scatter.',
  section: 'Mark',
  tags: ['point', 'encode.shape', 'hollowDiamond', 'triangle', 'hexagon', 'encode.size'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/point.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
