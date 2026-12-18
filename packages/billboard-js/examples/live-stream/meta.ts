// billboard-js example: Live Stream
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live Stream',
  summary:
    'A one-second monitor: chart.flow() appends a CPU and a memory reading to a timeseries chart and slides the oldest second off the left edge, so the window keeps scrolling.',
  section: 'Highlights',
  tags: ['flow', 'timeseries', 'area-spline', 'spline', 'grid.y.lines', 'tick.format'],
  docs: [
    'repo/src/Chart/api/flow.ts',
    'repo/How-to-implement-realtime-chart?.md',
    'repo/MODULE_IMPORTS.md',
    'repo/src/config/Options/axis/x.ts',
    'repo/src/config/Options/common/grid.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
