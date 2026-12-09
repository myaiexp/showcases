// ag-charts example: Basic Pie Chart
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Basic Pie Chart',
  summary:
    'A pie series sizes each sector from angleKey, and the total of all values makes the full circle. legendItemKey picks the field that names each legend entry.',
  section: 'Pie & Donut',
  tags: ['pie', 'angleKey', 'legendItemKey'],
  docs: [
    `${D}/pie-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
