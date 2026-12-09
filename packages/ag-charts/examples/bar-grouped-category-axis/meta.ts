// ag-charts example: Bars on a Grouped Category Axis
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Bars on a Grouped Category Axis',
  summary:
    'A grouped-category axis shows hierarchical categories. Each datum gives its category as an array, here year then quarter, and the axis draws the quarters under their year with a separator.',
  section: 'Bar',
  tags: ['bar', 'grouped-category', 'xKey'],
  docs: [
    `${D}/bar-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
