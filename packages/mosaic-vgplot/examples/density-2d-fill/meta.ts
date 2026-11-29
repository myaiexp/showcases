// mosaic-vgplot example: density with fill density
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "density with fill density",
  summary: "Earthquake epicentres as a 2D density: one dot per grid cell, filled by the computed density column. A slider changes the kernel bandwidth live.",
  section: "Density marks",
  tags: ["density", "fill", "bandwidth", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
