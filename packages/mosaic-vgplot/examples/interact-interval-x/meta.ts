// mosaic-vgplot example: intervalX brush
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "intervalX brush",
  summary: "A 1D brush along the time axis. intervalX adds a range predicate on the date field, and the histogram of weather types below recounts for just the brushed days.",
  section: "Interactors",
  tags: ["intervalX", "Selection.crossfilter", "filterBy", "areaY", "barX"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
