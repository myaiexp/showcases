// d3 example: polygonContains: Monte Carlo area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "polygonContains: Monte Carlo area",
  summary: "polygonContains(polygon, point) tests a point against a polygon. Random points rain onto a star, and those inside are coloured; the fraction inside times the box area estimates polygonArea, converging on the exact value that polygonArea computes directly. Reset restarts the estimate.",
  section: "d3-polygon",
  tags: ["polygonContains","polygonArea","randomLcg"],
  docs: ["repo/docs/d3-polygon.md","repo/docs/d3-random.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
