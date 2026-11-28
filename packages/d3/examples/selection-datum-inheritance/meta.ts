// d3 example: Data: datum and what children inherit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Data: datum and what children inherit",
  summary: "selection.select hands its parent's datum to the child it finds, selectAll does not. Bars on the left take their heights from the group's datum through select; the line on the right is rebound with selection.datum and redrawn.",
  section: "d3-selection",
  tags: ["selection.datum","selection.select","selection.selectAll","selection.data","d3.line"],
  docs: [
    "repo/docs/d3-selection/joining.md",
    "repo/docs/d3-selection/selecting.md",
    "repo/docs/d3-shape/line.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
