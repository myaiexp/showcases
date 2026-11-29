// mosaic-vgplot example: densityY as lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "densityY as lines",
  summary: "The type option swaps the mark densityY draws. With lineY and a stroke per species, the same smoothed counts become outlines, and a bins slider coarsens the underlying grid.",
  section: "Density marks",
  tags: ["densityY", "type", "lineY", "bins", "stroke", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
