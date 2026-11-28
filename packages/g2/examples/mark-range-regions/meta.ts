// g2 example: Range mark regions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Range mark regions',
  summary:
    'The range mark shades rectangles from [x0, x1] and [y0, y1] arrays: four quadrants of a change-in-rate scatter get alternating fills behind lineX and lineY zero lines.',
  section: 'Mark',
  tags: ['range', 'lineX', 'lineY', 'encode.x', 'scale.color.independent'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/range.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
