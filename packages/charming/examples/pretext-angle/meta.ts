// charming example: Pretext angle: turning the lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pretext angle: turning the lines',
  summary:
    'angle, in degrees, rotates the direction the lines of text run in; each fragment\'s own angle follows. The same hexagon is filled with lines at an angle that sweeps back and forth, drawn on Canvas with each fragment rotated to match.',
  section: 'Pretext',
  tags: ['cm.layoutTextInPath', 'angle', 'cm.pathPolygon', 'cm.context2d'],
  docs: ['repo/docs/pretext.md', 'repo/docs/path.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
