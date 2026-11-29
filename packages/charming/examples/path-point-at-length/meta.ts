// charming example: getPointAtLength along a built path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'getPointAtLength along a built path',
  summary:
    'A path string from Charming\'s builders is an ordinary SVG d, so the browser can walk it: getTotalLength measures it and getPointAtLength returns the point at any distance. Dots evenly spaced along the outline chase each other round a rounded ellipse, a rect and a star in turn.',
  section: 'Path',
  tags: ['getPointAtLength', 'getTotalLength', 'cm.pathEllipse', 'cm.pathRect', 'cm.pathPolygon', 'cm.attr'],
  docs: ['repo/docs/path.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
