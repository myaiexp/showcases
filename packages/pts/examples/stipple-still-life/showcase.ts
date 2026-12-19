// pts showcase: Stipple still life
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Stipple still life',
  summary:
    'A still life of fruit, a jug and a cup is painted in code into a small Img under one lamp, and its darkness becomes a density map. Thousands of ink dots, seeded by Poisson-disk sampling, relax towards that map: each step builds the Voronoi cells and moves every dot to the density-weighted centroid of its cell, summed over the cell\'s triangles. Drag the lamp and the shadows swing round while the dots flow into them; Arrange sets the table three ways, and Cells draws the Voronoi cells behind the dots.',
  // The library APIs this piece composes.
  tags: ['Img.blank', 'Img.loadPixels', 'Create.sampling', 'Create.delaunay', 'Delaunay.voronoi', 'Polygon.centroid', 'Polygon.area', 'Bound.fromGroup', 'CanvasForm.points', 'CanvasForm.compound', 'CanvasForm.image'],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: ['repo/docs.md', 'repo/guide/md/_0900_Image.md', 'repo/src/Image.ts', 'repo/src/Create.ts', 'repo/src/Op.ts', 'repo/src/Num.ts', 'repo/src/Canvas.ts'],
  added: '2026-12-19',
});
