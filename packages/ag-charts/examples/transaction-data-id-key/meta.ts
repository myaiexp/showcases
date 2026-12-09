// ag-charts example: Transaction: dataIdKey
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Transaction: dataIdKey',
  summary:
    'With dataIdKey set, items are identified by their id field instead of by reference. Remove needs only the id, and update replaces the matching item with a new object.',
  section: 'Data',
  tags: ['dataIdKey', 'applyTransaction', 'remove', 'update'],
  docs: [
    `${D}/transactions/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
