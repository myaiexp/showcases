// mosaic-vgplot example: highlight channels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "highlight channels",
  summary: "highlight takes a selection in by and, as extra keys, the styles unselected items get. Brushing the histogram greys out the dots of other days instead of just dimming them.",
  section: "Interactors",
  tags: ["highlight", "by", "fill", "fillOpacity", "intervalX"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
