// ag-charts example: Updating Data with updateDelta
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Updating Data with updateDelta',
  summary:
    'chart.updateDelta takes only the options that change, here a fresh data array, and leaves everything else alone. A timer and a button each send new values.',
  section: 'Data',
  tags: ['updateDelta', 'data'],
  docs: [
    `${D}/data-configuration/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
