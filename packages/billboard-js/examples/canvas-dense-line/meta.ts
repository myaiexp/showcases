// billboard-js example: Canvas: 20,000-Point Line
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Canvas: 20,000-Point Line',
  summary:
    'A 20,000-point line and area series drawn on one canvas; the v4 canvas renderer keeps this dense a chart responsive where SVG would need 20,000 DOM nodes.',
  section: 'Canvas Rendering',
  tags: ['render.mode', 'canvas', 'line', 'area', 'transition.duration'],
  docs: [
    'repo/CHANGELOG-v4.md',
    'repo/src/config/Options/common/main.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
