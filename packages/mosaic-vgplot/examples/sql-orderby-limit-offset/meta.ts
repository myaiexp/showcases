// mosaic-vgplot example: Query: orderby, limit and offset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Query: orderby, limit and offset",
  summary:
    "orderby sorts, limit caps the rows and offset skips the first rows. Three queries page through the athletes ranked by gold medals.",
  section: "SQL: Queries",
  tags: ["Query", "orderby", "limit", "offset", "desc"],
  docs: [
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
