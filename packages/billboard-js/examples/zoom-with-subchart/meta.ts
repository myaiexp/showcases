// billboard-js example: Zoom Together with Subchart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Zoom Together with Subchart',
  summary:
    'Wheel zoom and a subchart on one chart: zooming the main plot moves the subchart brush, and moving the brush zooms the plot.',
  section: 'Zoom & Subchart',
  tags: ['zoom.enabled', 'subchart.show', 'chart.zoom'],
  docs: [
    'repo/src/config/Options/interaction/zoom.ts',
    'repo/src/config/Options/interaction/subchart.ts',
    'repo/src/Chart/api/zoom.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
