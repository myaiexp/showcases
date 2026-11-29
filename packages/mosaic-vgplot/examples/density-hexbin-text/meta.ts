// mosaic-vgplot example: hexbin type text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "hexbin type text",
  summary: "The type option replaces hexagons with another mark. With type text each bin prints its own average magnitude, a map of numbers on a hexagonal grid.",
  section: "Density marks",
  tags: ["hexbin", "type", "text", "avg"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
