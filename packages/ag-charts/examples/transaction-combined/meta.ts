// ag-charts example: Transaction: Combined Operations
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Transaction: Combined Operations',
  summary:
    'One applyTransaction call adds, removes and updates in a single step, processed in that order. The returned promise resolves once the chart has rendered, and the log shows it.',
  section: 'Data',
  tags: ['applyTransaction', 'add', 'remove', 'update'],
  docs: [
    `${D}/transactions/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
