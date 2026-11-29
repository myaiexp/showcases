// mosaic-vgplot example: contour outlines over points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "contour outlines over points",
  summary: "Penguin bill measurements with white contour strokes drawn over the points. Contour takes stroke as well as fill, and strokeWidth like any other mark.",
  section: "Density marks",
  tags: ["contour", "stroke", "strokeWidth", "bandwidth", "dot", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
