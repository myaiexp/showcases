// crashcat example: Debug Renderer: Triangle Mesh BVH
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Debug Renderer: Triangle Mesh BVH',
  summary:
    "Balls roll over a bumpy triangle-mesh terrain while the debug renderer draws the mesh's own bounding volume hierarchy, its leaf nodes (small groups of triangles) and the non-leaf nodes above them.",
  section: 'Debug Renderer',
  tags: ['options.triangleMeshBvh.enabled', 'options.triangleMeshBvh.showLeafNodes', 'options.triangleMeshBvh.showNonLeafNodes', 'triangleMesh.create'],
  docs: ['repo/README.md', 'repo/docs/debug-renderer.ts', 'repo/three/debug-renderer.ts', 'repo/README.md', 'repo/src/shapes/utils/triangle-mesh-bvh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
