// billboard-js example: Canvas: 40,000 Points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Canvas: 40,000 Points',
  summary:
    'The v4 canvas renderer draws three clouds of 40,000 scatter points into a single canvas instead of 40,000 SVG circles, and wheel zoom with rescale still works on it.',
  section: 'Highlights',
  tags: ['render.mode', 'canvas', 'scatter', 'data.xs', 'zoom', 'zoom.rescale', 'point.opacity'],
  docs: [
    'repo/CHANGELOG-v4.md',
    'repo/README.md',
    'repo/src/config/Options/common/main.ts',
    'repo/src/config/Options/interaction/zoom.ts',
    'repo/src/config/Options/data/axis.ts',
    'repo/src/Chart/api/zoom.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
