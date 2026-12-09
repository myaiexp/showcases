// ag-charts example: Transaction: Add at Index
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Transaction: Add at Index',
  summary:
    'addIndex chooses where added items are inserted: at the start, at position 2 or at the end. Each new bar is numbered in the order it is added, so its landing slot is easy to see.',
  section: 'Data',
  tags: ['applyTransaction', 'add', 'addIndex'],
  docs: [
    `${D}/transactions/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
