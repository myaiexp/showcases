// a5 example: Paris to London Line
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Paris to London Line",
  summary: "lineStringToCells along a two-point segment from Paris to London: every cell the great-circle line crosses. The slider sets the resolution.",
  section: "Indexing",
  tags: ["lineStringToCells", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
