// ag-charts example: Create and Update
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Create and Update',
  summary:
    'AgCharts.create returns a chart instance, and update() applies a complete new options object. Buttons here swap the series type, the title and the data by building new options and calling update, which also redraws on a timer in the card.',
  section: 'Chart API',
  tags: ['AgCharts.create', 'update', 'AgChartInstance'],
  docs: [
    `${D}/api-create-update/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
