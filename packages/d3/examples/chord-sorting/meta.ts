// d3 example: padAngle and the three sorts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "padAngle and the three sorts",
  summary: "chord.padAngle spaces the groups; sortGroups orders the arcs round the circle, sortSubgroups orders the ribbon ends inside each arc, and sortChords decides which ribbon is drawn on top. Selects switch each between ascending, descending and the matrix's own order.",
  section: "d3-chord",
  tags: ["chord.padAngle","chord.sortGroups","chord.sortSubgroups","chord.sortChords","d3.ascending","d3.descending"],
  docs: ["repo/docs/d3-chord/chord.md","repo/docs/d3-chord/ribbon.md","repo/docs/d3-array/sort.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
