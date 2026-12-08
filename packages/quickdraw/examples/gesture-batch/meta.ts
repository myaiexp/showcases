// quickdraw example: One Gesture, One Undo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One Gesture, One Undo',
  summary:
    'Two stores grow the same 120-point spiral stroke one update at a time. The left one writes plainly and collects an undo entry per point; the right one wraps the stroke in beginBatch and endBatch, so one undo removes it whole.',
  section: 'The data model',
  tags: ['beginBatch', 'endBatch', 'store.undos', 'store.undo', 'listenHistory'],
  docs: ['repo/apps/docs/content/data-model.mdx', 'repo/packages/core/src/store.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
