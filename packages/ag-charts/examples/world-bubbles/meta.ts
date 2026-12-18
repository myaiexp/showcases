// ag-charts example: Wealth and Health Bubbles
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Wealth and Health Bubbles',
  summary:
    'Five bubble series, one per region, plot income against life expectancy with population as bubble size. A log x axis spreads incomes from $1k to $100k, a shared sizeDomain keeps bubble sizes comparable across series, and labelKey names the nations wherever labels fit. The year slider rebuilds the data with update().',
  section: 'Highlights',
  tags: ['bubble', 'sizeKey', 'sizeDomain', 'labelKey', 'log axis', 'update'],
  docs: [
    `${D}/bubble-series/index.mdoc`,
    `${D}/axes-types/index.mdoc`,
    `${D}/series-labels/index.mdoc`,
    `${D}/api-create-update/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
