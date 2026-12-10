// crashcat example: Debug Renderer: Static Compound BVH
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Debug Renderer: Static Compound BVH',
  summary:
    "A static compound of many boxes forms a castle wall that balls are thrown at, drawn with the debug renderer's static compound BVH so the tree over its children (leaf groups and the nodes above) is visible.",
  section: 'Debug Renderer',
  tags: ['options.staticCompoundBvh.enabled', 'options.staticCompoundBvh.showLeafNodes', 'options.staticCompoundBvh.showNonLeafNodes', 'staticCompound.create'],
  docs: ['repo/README.md', 'repo/docs/debug-renderer.ts', 'repo/three/debug-renderer.ts', 'repo/src/shapes/static-compound.ts', 'repo/src/shapes/utils/static-compound-bvh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
