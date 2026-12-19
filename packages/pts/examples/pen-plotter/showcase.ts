// pts showcase: Pen plotter
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Pen plotter',
  summary:
    'A generative print drawn the way a pen plotter would, as live SVG on a sheet of paper. Overlapping circles, squares, triangles, stars and bands are split into faces with Path.divide, and each face is hatched with its own angle and spacing in one of three inks, some cross-hatched, some left blank. The pen plots them in order, changing ink, lifting between strokes, with a title block counting the strokes. Tap a face to give it a new hatch and have it replotted, start a new poster, change the plot speed, or export the finished print as an SVG file.',
  tags: ['SVGSpace', 'SVGForm', 'Path.divide', 'Path.intersect', 'Line.intersectPolygon2D', 'Polygon.hasIntersectPoint', 'Polygon.fromCenter', 'Polygon.area', 'Polygon.centroid', 'Rectangle.corners', 'Create.radialPts', 'Group.rotate2D'],
  docs: ['repo/docs.md', 'repo/guide/md/_0400_Op.md', 'repo/guide/md/_0500_Space.md', 'repo/src/Svg.ts', 'repo/src/Op.ts', 'repo/src/_path.ts'],
  added: '2026-12-19',
});
