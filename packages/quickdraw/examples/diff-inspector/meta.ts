// quickdraw example: Diff Inspector
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Diff Inspector',
  summary:
    'store.listen logs every diff the board emits as +added -removed ~updated with the ids involved and the source: user for local edits, remote for applied ones. A scripted pointer draws, moves and erases, and a peer note arrives as a remote put.',
  section: 'The data model',
  tags: ['store.listen', 'Diff', 'DiffSource', 'store.put', 'store.undo'],
  docs: ['repo/apps/docs/content/data-model.mdx', 'repo/packages/core/src/store.js', 'repo/packages/core/types/index.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
