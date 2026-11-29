// mosaic-vgplot example: raster interpolation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "raster interpolation",
  summary: "Aeromagnetic survey readings drawn as a raster whose fill is an aggregate. A menu bound to interpolate switches between none, linear, nearest, barycentric and random-walk filling of the empty pixels.",
  section: "Density marks",
  tags: ["raster", "interpolate", "fill", "avg", "menu"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md", "repo/docs/api/inputs/menu.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
