// ag-charts example: Modules Per Chart
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Modules Per Chart',
  summary:
    'Two charts are created with the modules option of AgCharts.create, so each is handed only the series and axis modules it needs. The bar chart gets BarSeriesModule and the line chart gets LineSeriesModule.',
  section: 'Getting Started',
  tags: ['modules', 'AgCharts.create', 'BarSeriesModule', 'LineSeriesModule'],
  docs: [
    `${D}/module-registry/index.mdoc`,
    `${D}/installation/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
