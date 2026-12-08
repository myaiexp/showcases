// pts example: Divided Faces
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Divided Faces',
  summary:
    'Path.divide cuts a triangle, a square and a hexagon into faces wherever their edges cross. Each face is coloured and pushed away from the middle as the pointer moves out, showing every region of overlap.',
  section: 'Path',
  tags: ['Path.divide', 'CanvasForm.compound', 'Geom.centroid', 'Polygon.fromCenter'],
  docs: ['repo/docs.md', 'repo/src/_path.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
