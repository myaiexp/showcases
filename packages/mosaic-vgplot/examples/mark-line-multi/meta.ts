// mosaic-vgplot example: lineY with z series
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "lineY with z series",
  summary: "Five stocks as five lines from one table: the stroke channel doubles as the series grouping, and M4 trims each to the width. The y channel is a closing price.",
  section: "Marks",
  tags: ["lineY", "stroke", "z", "M4", "filterBy"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/vgplot/index.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
