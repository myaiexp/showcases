// billboard-js example: Wheel Zoom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Wheel Zoom',
  summary:
    'zoom.enabled with the default type lets the mouse wheel zoom the x axis; zoom.extent limits how far it can go. The card zooms through chart.zoom().',
  section: 'Zoom & Subchart',
  tags: ['zoom.enabled', 'zoom.type', 'zoom.extent', 'chart.zoom'],
  docs: [
    'repo/src/config/Options/interaction/zoom.ts',
    'repo/src/Chart/api/zoom.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
