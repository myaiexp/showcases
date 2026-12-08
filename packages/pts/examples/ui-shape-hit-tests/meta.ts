// pts example: UI Shape Hit Tests
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'UI Shape Hit Tests',
  summary:
    'UIButtons in all five built-in shapes, rectangle, circle, polygon, line and polyline, report hover as the pointer passes over them. A slider changes the lineThreshold that decides how close to a line counts as hitting it.',
  section: 'UI',
  tags: ['UIShape', 'UIButton', 'UI.state', 'lineThreshold', 'Line.fromAngle', 'Polygon.fromCenter'],
  docs: ['repo/docs.md', 'repo/src/UI.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
