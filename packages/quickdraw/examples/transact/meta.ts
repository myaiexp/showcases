// quickdraw example: One Transaction
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One Transaction',
  summary:
    'The same twelve boxes are written to two stores. Twelve separate store.put calls emit twelve diffs and twelve undo entries; the same puts inside store.transact emit one diff and one entry, so a single undo removes the whole group.',
  section: 'The data model',
  tags: ['store.transact', 'store.put', 'store.undo', 'undos'],
  docs: ['repo/apps/docs/content/data-model.mdx', 'repo/packages/core/src/store.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
