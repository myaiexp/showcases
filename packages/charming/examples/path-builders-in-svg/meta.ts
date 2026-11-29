// charming example: Path builders: line, circle, rect, ellipse, polygon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Path builders: line, circle, rect, ellipse, polygon',
  summary:
    'Each path builder returns an SVG d string from plain numbers: pathLine is open, pathCircle, pathRect, pathEllipse and pathPolygon are closed. All five are drawn into one SVG, as the d of a path element, and their numbers breathe over time.',
  section: 'Path',
  tags: ['cm.pathLine', 'cm.pathCircle', 'cm.pathRect', 'cm.pathEllipse', 'cm.pathPolygon', 'cm.svg', 'd'],
  docs: ['repo/docs/path.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
