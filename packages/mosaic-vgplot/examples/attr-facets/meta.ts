// mosaic-vgplot example: Facets with fx and fy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Facets with fx and fy",
  summary: "Penguins split by species across and sex down, one small scatter per cell. A slider drives facetMargin to open up or close the gaps between cells.",
  section: "Plots & attributes",
  tags: ["fx", "fy", "facetMargin", "facetGrid", "dot", "slider"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
