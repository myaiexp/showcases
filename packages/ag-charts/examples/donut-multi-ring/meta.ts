// ag-charts example: Multi-Donut Chart
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Multi-Donut Chart',
  summary:
    'Two donut series draw as concentric rings when each sets an outerRadiusRatio and innerRadiusRatio. The gap and the ring thickness come from the differences between them, and a title with showInLegend tells the rings apart.',
  section: 'Pie & Donut',
  tags: ['donut', 'outerRadiusRatio', 'innerRadiusRatio', 'title', 'showInLegend'],
  docs: [
    `${D}/donut-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
