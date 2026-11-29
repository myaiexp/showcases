// mosaic-vgplot example: raster layers per group
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "raster layers per group",
  summary: "A non-aggregate fill makes one raster per category, each with its own colour and density as opacity. Athletes' height and weight split by sex.",
  section: "Density marks",
  tags: ["raster", "fill", "fillOpacity", "bandwidth", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
