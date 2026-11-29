// mosaic-vgplot example: Legend as a filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Legend as a filter",
  summary: "A discrete legend takes a Selection with as and works like toggleColor: click a swatch to keep only that species in the histogram, shift-click to add others. The legend dims what is off.",
  section: "Legends",
  tags: ["colorLegend", "as", "Selection.crossfilter", "toggle", "filterBy"],
  docs: ["repo/docs/api/vgplot/legends.md", "repo/docs/api/core/selection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
