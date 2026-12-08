// quickdraw example: Undo by Hand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Undo by Hand',
  summary:
    'invertDiff swaps a diff\'s added and removed records and flips each updated pair, which is exactly what undo is. Applying the inverse of the last change with applyDiff reverses an add, a move or a removal, and applying it again brings the change back.',
  section: 'The data model',
  tags: ['invertDiff', 'applyDiff', 'store.listen', 'Diff'],
  docs: ['repo/apps/docs/content/data-model.mdx', 'repo/packages/core/src/store.js', 'repo/packages/core/types/index.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
