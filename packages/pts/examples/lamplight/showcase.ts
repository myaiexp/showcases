// pts showcase: Lamplight
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Lamplight',
  summary:
    'A top-down plan of a small gallery with three lamps to place. Each lamp casts its true visibility polygon, ray by ray, around walls and plinths; the lights mix additively, whatever no lamp reaches is hatched as shadow, and the readout counts the lit share of the floor. Hang all six artworks in light and the exhibition is ready. Drag the lamps, pick one with 1-3 and the arrow keys, or tap the floor to bring it there; three rooms rescale to any screen.',
  // The library APIs this piece composes.
  tags: ['Line.intersectLineWithRay2D', 'Line.intersectLine2D', 'Path.unite', 'Path.minusFront', 'Polygon.area', 'Polygon.hasIntersectPoint', 'Polygon.fromCenter', 'UIDragger', 'Space.track', 'CanvasForm.compound', 'CanvasForm.composite'],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: ['repo/docs.md', 'repo/guide/md/_0400_Op.md', 'repo/guide/md/_0500_Space.md', 'repo/src/Op.ts', 'repo/src/UI.ts', 'repo/src/Canvas.ts'],
  added: '2026-12-19',
});
