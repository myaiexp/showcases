// ag-charts example: Line over Time
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Line over Time',
  summary:
    'Dates in the xKey field switch the x axis to a time axis, which picks a label format to suit the time span. The two sensor lines show hourly temperature readings.',
  section: 'Line',
  tags: ['line', 'time axis', 'Date'],
  docs: [
    `${D}/line-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
