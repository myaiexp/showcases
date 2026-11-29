// mosaic-vgplot example: Map projections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Map projections",
  summary: "The countries of the world as geo features in a projection chosen by a menu. projectionType swaps mercator, equal-earth, natural-earth1 and others; projectionRotate turns the globe.",
  section: "Plots & attributes",
  tags: ["projectionType", "projectionRotate", "geo", "sphere", "graticule", "menu"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/slider.md", "repo/docs/api/inputs/menu.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
