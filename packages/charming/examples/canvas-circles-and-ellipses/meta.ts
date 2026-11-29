// charming example: Circles and ellipses: fill and stroke
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Circles and ellipses: fill and stroke',
  summary:
    'The four shape helpers fill or stroke a circle (centre, radius) or an axis-aligned ellipse (centre, two radii) using the context\'s current style. A little solar system uses all four: a filled sun, stroked circle halos, stroked ellipse orbits, and filled ellipse shadows under each planet.',
  section: 'Canvas',
  tags: ['cm.fillCircle', 'cm.strokeCircle', 'cm.fillEllipse', 'cm.strokeEllipse'],
  docs: ['repo/docs/canvas.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
