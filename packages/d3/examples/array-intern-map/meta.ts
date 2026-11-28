// d3 example: InternMap: keys by value
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "InternMap: keys by value",
  summary: "A plain Map treats two Date objects for the same instant as different keys; d3.InternMap interns them by valueOf, so they collapse into one entry, and d3.group and d3.rollup use it for Date keys. The same events are grouped by day with a Map and with an InternMap, and the card shows how many groups each produces.",
  section: "d3-array",
  tags: ["InternMap","InternSet","group","rollup"],
  docs: ["repo/docs/d3-array/intern.md","repo/docs/d3-array/group.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
