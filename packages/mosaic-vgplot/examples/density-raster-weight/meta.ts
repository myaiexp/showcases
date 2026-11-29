// mosaic-vgplot example: raster weight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "raster weight",
  summary: "A heatmap of earthquake locations weighted by magnitude, next to the unweighted count. The weight option multiplies each sample's contribution before the smoothing.",
  section: "Density marks",
  tags: ["heatmap", "weight", "bandwidth", "hconcat"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
