// pts example: SVG Mirror
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'SVG Mirror',
  summary:
    'One drawing function paints a breathing B-spline blob, turning triangles and a ring of dots into a canvas on the left and into live svg elements on the right. Both follow the same pointer.',
  section: 'Highlights',
  tags: ['CanvasSpace', 'SVGSpace', 'SVGForm', 'Curve.bspline', 'Triangle.fromCenter', 'Create.radialPts'],
  docs: ['repo/guide/md/_0500_Space.md', 'repo/docs.md', 'repo/src/Svg.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
