// billboard-js example: Move a Series to the Second Axis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Move a Series to the Second Axis',
  summary:
    'chart.data.axes() reassigns series to y or y2 at runtime; moving a series to y2 gives it its own scale without regenerating the chart.',
  section: 'API',
  tags: ['chart.data.axes', 'axis.y2.show'],
  docs: [
    'repo/src/Chart/api/data.ts',
    'repo/src/config/Options/axis/y2.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
