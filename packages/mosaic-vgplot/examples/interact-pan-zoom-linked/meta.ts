// mosaic-vgplot example: Linked pan and zoom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Linked pan and zoom",
  summary: "Two plots share one x Selection, so zooming either moves both. The top plot draws the random walk, the bottom one the absolute change from step to step on the same time axis.",
  section: "Interactors",
  tags: ["panZoomX", "Selection", "linked", "x", "lineY"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
