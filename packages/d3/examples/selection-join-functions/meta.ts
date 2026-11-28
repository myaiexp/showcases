// d3 example: Joining: enter, update and exit functions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Joining: enter, update and exit functions",
  summary: "selection.join with three functions, one per fate of a datum. New letters drop in green, surviving ones slide to their place in white, and removed ones fall away in red. The key function keeps each letter's element tied to the letter.",
  section: "d3-selection",
  tags: ["selection.join","selection.data","selection.enter","selection.exit","selection.merge"],
  docs: [
    "repo/docs/d3-selection/joining.md",
    "repo/docs/d3-selection/control-flow.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
