// mosaic-vgplot example: heatmap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "heatmap",
  summary: "Walmart store locations as a smoothed density heatmap. heatmap is a raster with a linear binning default and a bandwidth of 20 pixels; the slider overrides it.",
  section: "Density marks",
  tags: ["heatmap", "bandwidth", "pixelSize", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
