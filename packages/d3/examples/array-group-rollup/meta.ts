// d3 example: group, rollup, index and flatGroup
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "group, rollup, index and flatGroup",
  summary: "The docs' RIAA revenue table (1,081 rows) grouped three ways: group keeps the rows, rollup reduces each group to a number, and index keys single rows. Bars show total revenue per format group; a select switches between group, rollup(sum), rollup(mean), flatGroup by two keys and groupSort ordering.",
  section: "d3-array",
  tags: ["group","groups","rollup","rollups","index","flatGroup","flatRollup","groupSort","sum","mean"],
  docs: ["repo/docs/d3-array/group.md","repo/docs/d3-array/summarize.md","repo/docs/d3-dsv.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
