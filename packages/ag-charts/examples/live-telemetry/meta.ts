// ag-charts example: Live Server Telemetry
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Live Server Telemetry',
  summary:
    'A rolling window of server samples on a time axis: every 50 ms, applyTransaction removes the oldest record by reference and adds a new one, so only the change is processed. A y-axis style segment turns the CPU line red above 80%.',
  section: 'Highlights',
  tags: ['applyTransaction', 'remove', 'add', 'segmentation', 'time axis', 'area', 'line'],
  docs: [
    `${D}/high-frequency-data/index.mdoc`,
    `${D}/transactions/index.mdoc`,
    `${D}/style-segments/index.mdoc`,
    `${D}/axes-time/index.mdoc`,
    `${D}/axes-labels/index.mdoc`,
    `${D}/area-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
