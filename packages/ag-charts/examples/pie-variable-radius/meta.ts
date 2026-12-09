// ag-charts example: Pie with Variable Radius
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Pie with Variable Radius',
  summary:
    'radiusKey adds a second variable to a pie series. Each sector keeps its angle from angleKey but its radius follows the radiusKey value, which gives a rose chart showing amount and yield together.',
  section: 'Pie & Donut',
  tags: ['pie', 'radiusKey', 'angleKey'],
  docs: [
    `${D}/pie-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
