// billboard-js example: Timeseries X Axis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Timeseries X Axis',
  summary:
    'With axis.x.type timeseries the x values are dates; tick.format takes a d3 time pattern and tick.count sets how many labels to draw.',
  section: 'Axis',
  tags: ['axis.x.type', 'axis.x.tick.format', 'axis.x.tick.count', 'data.x'],
  docs: [
    'repo/src/config/Options/axis/x.ts',
    'repo/src/config/Options/data/data.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
