// d3 example: Density contours and bandwidth
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Density contours and bandwidth",
  summary: "contourDensity estimates a smooth density from scattered points and returns contour polygons of it. The bandwidth is the standard deviation of the Gaussian each point contributes: small shows every clump, large merges them. Cards sweep it; the full view has a slider.",
  section: "d3-contour",
  tags: ["contourDensity","density.x","density.y","density.size","density.bandwidth","density.thresholds"],
  docs: ["repo/docs/d3-contour/density.md","repo/docs/d3-random.md","repo/docs/d3-geo/path.md","repo/docs/d3-scale/sequential.md","repo/docs/d3-scale-chromatic/sequential.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
