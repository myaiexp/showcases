// mosaic-vgplot example: Rules from the database
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Rules from the database",
  summary: "ruleY with an aggregate: one horizontal line per species at its average body mass, queried like any other mark, on top of the raw dots.",
  section: "Marks",
  tags: ["ruleY", "avg", "dot", "sql"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
