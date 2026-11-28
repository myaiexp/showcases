// d3 example: Selecting: select, selectAll, selectChild, selectChildren
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Selecting: select, selectAll, selectChild, selectChildren",
  summary: "A small tree of rows and cells, queried one way after another. The matches stay lit while everything else dims, and the count read from selection.size(). Note how selectChild and selectChildren only look one level down.",
  section: "d3-selection",
  tags: ["selection.select","selection.selectAll","selection.selectChild","selection.selectChildren","selection.filter","selection.size","d3.selectAll"],
  docs: [
    "repo/docs/d3-selection/selecting.md",
    "repo/docs/d3-selection/control-flow.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
