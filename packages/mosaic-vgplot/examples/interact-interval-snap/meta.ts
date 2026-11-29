// mosaic-vgplot example: Brush pixelSize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Brush pixelSize",
  summary: "pixelSize makes the brush snap to a coarser grid. With 20-pixel steps there are far fewer distinct selections, so each one can be cached and a big table stays responsive.",
  section: "Interactors",
  tags: ["intervalX", "pixelSize", "Selection.crossfilter", "rectY"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
