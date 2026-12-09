// ag-charts example: Transaction: Remove and Update
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Transaction: Remove and Update',
  summary:
    'Remove and update match items by object reference. An item is mutated in place and passed to update, or passed to remove to disappear.',
  section: 'Data',
  tags: ['applyTransaction', 'remove', 'update'],
  docs: [
    `${D}/transactions/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
