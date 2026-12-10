// crashcat example: Supporting Face
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Supporting Face',
  summary:
    "A box and a convex hull spin while getShapeSupportingFace extracts the face (an edge-on polygon of 3 to 4 vertices) that is most opposed to a fixed direction, drawn as a bright outline; this is the face the manifold code clips.",
  section: 'Collision Algorithms',
  tags: ['getShapeSupportingFace', 'createFace', 'Face.vertices', 'Face.numVertices'],
  docs: ['repo/README.md', 'repo/src/shapes/shapes.ts', 'repo/src/utils/face.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
