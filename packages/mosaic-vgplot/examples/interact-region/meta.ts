// mosaic-vgplot example: region selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "region selection",
  summary: "Drag a rectangle over the scatter: region selects the individual points inside it, as a list of values, and the species chart beside it recounts. Unlike an interval it needs the points to be visible.",
  section: "Interactors",
  tags: ["region", "Selection.crossfilter", "highlight", "channels", "barX"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
