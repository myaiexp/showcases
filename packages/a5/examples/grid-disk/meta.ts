// a5 example: gridDisk
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'gridDisk',
  summary:
    'Every resolution-10 cell within k edge-sharing hops of a centre cell in Paris, each ring in its own colour. The disk comes back compacted with a compaction marker; uncompact lists its cells.',
  section: 'Traversal',
  tags: ['gridDisk', 'uncompact', 'count', 'lonLatToCell', 'cellToBoundary'],
  docs: ['repo/docs/api-reference/traversal.md', 'repo/docs/api-reference/compaction.md', 'repo/docs/api-reference/coverings.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
