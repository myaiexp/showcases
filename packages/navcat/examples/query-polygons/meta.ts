// navcat example: Polygons in a box
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Polygons in a box',
  summary:
    'A yellow box slides over the courtyard and queryPolygons returns the node refs of every polygon whose bounds overlap it. They are lit as the box moves, and a slider resizes it.',
  section: 'Advanced APIs',
  tags: ['queryPolygons', 'Box3', 'createNavMeshPolyHelper'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
