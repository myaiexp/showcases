// billboard-js example: Canvas: Zoom and Subchart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Canvas: Zoom and Subchart',
  summary:
    'Wheel zoom and a subchart overview both work on the canvas renderer; the card moves the brush through the subchart API.',
  section: 'Canvas Rendering',
  tags: ['render.mode', 'canvas', 'zoom', 'subchart', 'chart.subchart'],
  docs: [
    'repo/CHANGELOG-v4.md',
    'repo/src/config/Options/interaction/subchart.ts',
    'repo/src/config/Options/interaction/zoom.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
