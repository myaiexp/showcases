// d3 example: Nested joins: rows into cells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Nested joins: rows into cells",
  summary: "A matrix built from an array of arrays with two joins, one per level: each row datum is itself the data of the cell join (data(d => d)). Cells appear in a wave, and later joins update them in place.",
  section: "d3-selection",
  tags: ["selection.data","selection.join","selection.selectAll","d3.range"],
  docs: [
    "repo/docs/d3-selection/joining.md",
    "repo/docs/d3-selection/selecting.md",
    "repo/docs/d3-array/ticks.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
