// billboard-js example: Zoom Limits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Zoom Limits',
  summary:
    'zoom.x.min and zoom.x.max stop the x axis from zooming or panning outside a range, and chart.zoom.min() and max() change those limits at runtime.',
  section: 'Zoom & Subchart',
  tags: ['zoom.x.min', 'zoom.x.max', 'chart.zoom.min', 'chart.zoom.max'],
  docs: [
    'repo/src/config/Options/interaction/zoom.ts',
    'repo/src/Chart/api/zoom.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
