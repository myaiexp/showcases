// ag-charts example: Transaction: Rolling Window
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Transaction: Rolling Window',
  summary:
    'A line chart keeps its last 30 readings by adding the newest point and removing the oldest in one transaction on a timer.',
  section: 'Data',
  tags: ['applyTransaction', 'add', 'remove'],
  docs: [
    `${D}/transactions/index.mdoc`,
    `${D}/high-frequency-data/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
