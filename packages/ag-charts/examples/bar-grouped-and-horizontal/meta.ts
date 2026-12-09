// ag-charts example: Grouped and Horizontal Bars
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Grouped and Horizontal Bars',
  summary:
    'Several bar series on the same categories are grouped side by side by default. direction horizontal turns them into horizontal bars, and the toggle (or a timer in the card) flips between the two.',
  section: 'Bar',
  tags: ['bar', 'direction', 'horizontal', 'xKey', 'yKey', 'yName'],
  docs: [
    `${D}/bar-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
