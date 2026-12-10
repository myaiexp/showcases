// navcat example: Debug primitives on a 2D canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Debug primitives on a 2D canvas',
  summary:
    'navcat\'s debug helpers return plain DebugPrimitive lists of triangles, lines, points and boxes, so any renderer can draw them. A small 2D canvas renderer draws six of them top-down beside the navcat/three version.',
  section: 'Debug Utilities',
  tags: ['DebugPrimitive', 'DebugPrimitiveType', 'createNavMeshHelper', 'createHeightfieldHelper', 'createPolyMeshHelper', 'createSimplifiedContoursHelper'],
  docs: ['repo/README.md', 'repo/src/debug.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
