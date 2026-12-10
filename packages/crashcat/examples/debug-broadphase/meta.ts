// crashcat example: Debug Renderer: Broadphase DBVT
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Debug Renderer: Broadphase DBVT',
  summary:
    "Crates and balls tumble about while the debug renderer draws the broadphase's bounding volume tree, leaf nodes (one box per body) and non-leaf nodes (the boxes that group them), each switchable.",
  section: 'Debug Renderer',
  tags: ['options.broadphaseDbvt.enabled', 'options.broadphaseDbvt.showLeafNodes', 'options.broadphaseDbvt.showNonLeafNodes'],
  docs: ['repo/README.md', 'repo/docs/debug-renderer.ts', 'repo/three/debug-renderer.ts', 'repo/src/broadphase/dbvt.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
