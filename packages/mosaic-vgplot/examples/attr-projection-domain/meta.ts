// mosaic-vgplot example: Projection domain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Projection domain",
  summary: "projectionDomain fits the map to a GeoJSON object. A menu picks a country and a slider sets projectionInset; the map zooms to the chosen shape instead of the whole world.",
  section: "Plots & attributes",
  tags: ["projectionDomain", "projectionInset", "projectionType", "geo", "menu", "slider"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/slider.md", "repo/docs/api/inputs/menu.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
