// mosaic-vgplot example: Aspect ratio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Aspect ratio",
  summary: "Earthquake epicentres with aspectRatio under a slider. At 1 a degree of longitude equals a degree of latitude and the map shape stops stretching with the window.",
  section: "Plots & attributes",
  tags: ["aspectRatio", "slider", "dot", "Param.value"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
