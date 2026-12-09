// ag-charts example: Unit vs Continuous Time
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Unit vs Continuous Time',
  summary:
    'The same five months of sales on two axes. The unit-time axis gives every month a band, so April and May stay as empty bands, while the continuous time axis places each bar by its actual date.',
  section: 'Axes',
  tags: ['unit-time', 'time'],
  docs: [
    `${D}/axes-time/index.mdoc`,
    `${D}/axes-types/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
