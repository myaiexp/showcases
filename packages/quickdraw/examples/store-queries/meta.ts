// quickdraw example: Store Queries
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Store Queries',
  summary:
    'The store\'s read API, live: size, ids(), shapes(), maxZ(), minZ(), get() and asset(). A scripted pointer draws, an image shape and its asset arrive, a box is sent to the back and the image is deleted, and the numbers follow, asset left behind included.',
  section: 'The data model',
  tags: ['store.size', 'store.ids', 'store.shapes', 'store.maxZ', 'store.minZ', 'store.get', 'store.asset'],
  docs: ['repo/apps/docs/content/data-model.mdx', 'repo/packages/core/src/store.js', 'repo/packages/core/types/index.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
