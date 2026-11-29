// mosaic-vgplot example: Data definitions: files, select, where and queries
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Data definitions: files, select, where and queries",
  summary:
    "The data section loads a Parquet file with select and where options, then derives a second table from the first with a SQL string. Keys are order-sensitive, so later tables can read earlier ones.",
  section: "Spec",
  tags: ["parseSpec", "astToDOM", "data", "file", "select", "where", "query", "menu", "barX"],
  docs: [
    "repo/docs/api/spec/format.md",
    "repo/docs/api/sql/data-loading.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
