// mosaic-vgplot example: raster pixelSize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "raster pixelSize",
  summary: "The same survey at a chosen raster resolution. pixelSize is the cell size in screen pixels; larger cells mean a coarser grid and a much smaller query result.",
  section: "Density marks",
  tags: ["raster", "pixelSize", "interpolate", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
