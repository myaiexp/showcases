// charming example: pathContext with d3-geo: a turning globe
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'pathContext with d3-geo: a turning globe',
  summary:
    'd3-geo can draw into a pathContext too, so a projected map becomes the command arrays cm.path consumes. The sphere, a graticule and the land from the world-atlas package (imported as a module, no fetch) are three cm.path shapes in one flow, re-projected as the orthographic globe rotates.',
  section: 'Path',
  tags: ['cm.pathContext', 'cm.path', 'd3.geoPath', 'geoOrthographic', 'geoGraticule', 'world-atlas'],
  docs: ['repo/docs/path.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
