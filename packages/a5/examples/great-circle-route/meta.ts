// a5 example: Round-the-World Flight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Round-the-World Flight",
  summary: "A plane dot follows a great-circle route through six cities while the globe follows it, and the cells lineStringToCells found light up in the order it returned them.",
  section: "Highlights",
  tags: ["lineStringToCells", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
