// billboard-js example: Drag Zoom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drag Zoom',
  summary:
    'zoom.type drag zooms into the rectangle you drag across the plot, and a reset button appears once you are zoomed in.',
  section: 'Zoom & Subchart',
  tags: ['zoom.type', 'zoom.resetButton', 'chart.unzoom'],
  docs: [
    'repo/src/config/Options/interaction/zoom.ts',
    'repo/src/Chart/api/zoom.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
