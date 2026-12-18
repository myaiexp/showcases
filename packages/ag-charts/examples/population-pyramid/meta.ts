// ag-charts example: Population Pyramid
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Population Pyramid',
  summary:
    "Two horizontal bar series, stacked so each age band is one row: men are stored as negative numbers and point left, women right. Label and axis formatters print absolute values, and the chart-wide formatter does the same for the tooltip. The year slider ages the population with update().",
  section: 'Highlights',
  tags: ['bar', "direction: 'horizontal'", 'stacked', 'label.placement', 'formatter', 'update'],
  docs: [
    `${D}/bar-series/index.mdoc`,
    `${D}/series-labels/index.mdoc`,
    `${D}/formatters/index.mdoc`,
    `${D}/axes-labels/index.mdoc`,
    `${D}/api-create-update/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
