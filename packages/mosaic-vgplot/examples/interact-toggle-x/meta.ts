// mosaic-vgplot example: toggleX filters a histogram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "toggleX filters a histogram",
  summary: "Click bars of the weather chart to choose weather types. The selection is a plain SQL predicate, so the temperature histogram beside it recounts only those days.",
  section: "Interactors",
  tags: ["toggleX", "highlight", "filterBy", "Selection.intersect", "rectY"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
