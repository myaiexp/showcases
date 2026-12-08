// billboard-js example: Canvas: Live Flow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Canvas: Live Flow',
  summary:
    'chart.flow() works on the canvas renderer too: a new point arrives every half second and the canvas frame scrolls while the oldest drops off.',
  section: 'Canvas Rendering',
  tags: ['render.mode', 'canvas', 'flow', 'chart.flow'],
  docs: [
    'repo/CHANGELOG-v4.md',
    'repo/src/Chart/api/flow.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
