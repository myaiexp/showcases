// ag-charts example: Partial Updates with updateDelta
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Partial Updates with updateDelta',
  summary:
    'updateDelta() merges a partial options object into the current state, so a title and background change needs only those two properties. getOptions() returns the applied options, and the log prints the title it reads back after each call.',
  section: 'Chart API',
  tags: ['updateDelta', 'getOptions', 'AgChartInstance'],
  docs: [
    `${D}/api-create-update/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
