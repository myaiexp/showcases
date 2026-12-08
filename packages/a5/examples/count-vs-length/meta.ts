// a5 example: count vs Array Length
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "count vs Array Length",
  summary:
    "France's covering at rising resolutions: how many cells count() says it stands for against how many values it stores, on log-scale bars. count is a bigint and nothing is uncompacted.",
  section: "Coverings",
  tags: ["count", "polygonToCells", "union"],
  docs: ["repo/docs/api-reference/coverings.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
