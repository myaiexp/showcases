// crashcat example: Debug Renderer: Wireframe Bodies
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Debug Renderer: Wireframe Bodies',
  summary:
    "A mix of shapes (box, sphere, capsule, cylinder, convex hull and a compound) tumbling in a bowl, drawn by the debug renderer as solid meshes and, on a toggle, as wireframes.",
  section: 'Debug Renderer',
  tags: ['options.bodies.wireframe', 'debugRenderer.init', 'convexHull.create', 'compound.create'],
  docs: ['repo/README.md', 'repo/docs/debug-renderer.ts', 'repo/three/debug-renderer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
