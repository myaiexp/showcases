// ag-charts example: Destroying a Chart
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Destroying a Chart',
  summary:
    'destroy() frees a chart instance and everything it allocated. The chart here is destroyed and created again from the button, and the card does the same on a timer, so it shows the empty container in between.',
  section: 'Chart API',
  tags: ['destroy', 'AgCharts.create', 'AgChartInstance'],
  docs: [
    `${D}/api-create-update/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
