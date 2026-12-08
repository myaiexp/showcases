// billboard-js example: Zoom with Y Rescale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Zoom with Y Rescale',
  summary:
    'zoom.rescale true recomputes the y axis for the zoomed range, so a small section of the series fills the plot instead of staying flat.',
  section: 'Zoom & Subchart',
  tags: ['zoom.rescale', 'chart.zoom'],
  docs: [
    'repo/src/config/Options/interaction/zoom.ts',
    'repo/src/Chart/api/zoom.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
