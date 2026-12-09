// ag-charts example: Transaction: Add Items
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Transaction: Add Items',
  summary:
    'applyTransaction with add appends items to the end of the dataset without sending the whole array again. Buttons add one or five items.',
  section: 'Data',
  tags: ['applyTransaction', 'add'],
  docs: [
    `${D}/transactions/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
