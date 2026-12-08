// quickdraw example: Compose Diffs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Compose Diffs',
  summary:
    'Every diff from a drawing session is folded together with composeDiff. A stroke, a box that moves and an arrow that is drawn and erased shrink to a diff of two added records, and applying that single diff rebuilds the sketch on a second board.',
  section: 'The data model',
  tags: ['composeDiff', 'applyDiff', 'isDiffEmpty', 'store.listen'],
  docs: ['repo/apps/docs/content/data-model.mdx', 'repo/packages/core/src/store.js', 'repo/packages/core/types/index.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
