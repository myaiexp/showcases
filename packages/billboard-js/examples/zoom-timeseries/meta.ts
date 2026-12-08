// billboard-js example: Zoom a Timeseries by Dates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Zoom a Timeseries by Dates',
  summary:
    'On a timeseries axis chart.zoom() takes date strings, so a view can jump to a week or a month, and called with no argument it returns the current domain.',
  section: 'Zoom & Subchart',
  tags: ['chart.zoom', 'axis.x.type', 'timeseries', 'zoom.enabled'],
  docs: [
    'repo/src/Chart/api/zoom.ts',
    'repo/src/config/Options/axis/x.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
