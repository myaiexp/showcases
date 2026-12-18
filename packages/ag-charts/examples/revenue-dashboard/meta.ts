// ag-charts example: Revenue Dashboard
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Revenue Dashboard',
  summary:
    'Three stacked bar series make one column per month, a line series on a second y axis tracks the margin, and a dashed cross line marks the target. Axis label formatters add the units, and the tooltip lists the hovered month.',
  section: 'Highlights',
  tags: ['bar', 'stacked', 'line', 'yKeyAxis', 'crossLines', 'label.formatter', 'cornerRadius'],
  docs: [
    `${D}/bar-series/index.mdoc`,
    `${D}/combination-series/index.mdoc`,
    `${D}/axes-secondary/index.mdoc`,
    `${D}/axes-cross-lines/index.mdoc`,
    `${D}/axes-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
