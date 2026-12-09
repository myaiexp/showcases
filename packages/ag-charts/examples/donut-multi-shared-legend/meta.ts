// ag-charts example: Multi-Donut Shared Legend
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Multi-Donut Shared Legend',
  summary:
    'Two rings with the same legendItemKey values share one legend. Clicking a legend entry toggles that sector in both donuts, and showInLegend false on the second series avoids duplicated entries.',
  section: 'Pie & Donut',
  tags: ['donut', 'legendItemKey', 'showInLegend'],
  docs: [
    `${D}/donut-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
