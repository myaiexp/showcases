// d3 example: Weights and cell size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Weights and cell size",
  summary: "density.weight lets each point count for more than one; density.cellSize sets the grid the estimate is made on, trading resolution for speed. Points sized by weight are weighted in the density; a toggle ignores the weights, and a slider coarsens the cells until the contours turn blocky.",
  section: "d3-contour",
  tags: ["density.weight","density.cellSize","density.bandwidth","contourDensity","density.thresholds"],
  docs: ["repo/docs/d3-contour/density.md","repo/docs/d3-random.md","repo/docs/d3-geo/path.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
