// ag-charts example: Renaming Series
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Renaming Series',
  summary:
    'Without a yName the legend and tooltip show the raw yKey field name. Setting yName on each series replaces it with a readable label.',
  section: 'Getting Started',
  tags: ['yName', 'series', 'legend'],
  docs: [
    `${D}/create-a-basic-chart/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
