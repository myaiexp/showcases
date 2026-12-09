// ag-charts example: Global Formatter
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Global Formatter',
  summary:
    'The chart-level formatter is called by every piece of data text: axis labels, tooltips and series labels. It receives the source and the type of the value, and returns a string or undefined to fall back.',
  section: 'Data Elements',
  tags: ['formatter', 'source', 'type', 'value'],
  docs: [
    `${D}/formatters/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
