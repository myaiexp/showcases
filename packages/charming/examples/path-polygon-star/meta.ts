// charming example: pathPolygon from computed points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'pathPolygon from computed points',
  summary:
    'cm.pathPolygon(points) takes an array of [x, y] pairs and returns a closed path. Points alternating between an outer and an inner radius make a star; the number of points and the inner ratio morph over time, and the full view has sliders for both.',
  section: 'Path',
  tags: ['cm.pathPolygon', 'points', 'closed path', 'cm.svg'],
  docs: ['repo/docs/path.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
