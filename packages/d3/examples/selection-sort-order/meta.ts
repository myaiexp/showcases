// d3 example: Sorting a selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sorting a selection",
  summary: "selection.sort reorders the document to a comparator and returns the selection in that order, so a transition can slide each bar to its new slot. Sort by value or by name, either direction; order() puts the DOM in step with the data.",
  section: "d3-selection",
  tags: ["selection.sort","selection.order","selection.data","d3.ascending","d3.descending"],
  docs: [
    "repo/docs/d3-selection/modifying.md",
    "repo/docs/d3-selection/joining.md",
    "repo/docs/d3-array/sort.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
