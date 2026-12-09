// ag-charts example: High-Frequency Updates
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'High-Frequency Updates',
  summary:
    'A frame loop applies a transaction every frame, either rolling (remove old and add new) or append only. The series type selector rebuilds the chart as a line, area or scatter.',
  section: 'Data',
  tags: ['applyTransaction', 'add', 'remove', 'requestAnimationFrame'],
  docs: [
    `${D}/high-frequency-data/index.mdoc`,
    `${D}/transactions/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
