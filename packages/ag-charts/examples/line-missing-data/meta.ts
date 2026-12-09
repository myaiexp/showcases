// ag-charts example: Line with Missing Data
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Line with Missing Data',
  summary:
    'yKey values of null, undefined, NaN or Infinity leave a gap in the line. Setting connectMissingData true draws a line across the gap instead. A toggle flips it, and the card flips it on a timer.',
  section: 'Line',
  tags: ['line', 'connectMissingData', 'null', 'NaN'],
  docs: [
    `${D}/line-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
