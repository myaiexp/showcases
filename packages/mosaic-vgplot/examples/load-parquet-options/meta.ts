// mosaic-vgplot example: loadParquet with select and where
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "loadParquet with select and where",
  summary:
    "loadParquet takes select and where options, so the table is built from only the columns and rows you need. The generated statement is shown above the table it created.",
  section: "SQL: Dates & data loading",
  tags: ["loadParquet", "select", "where", "table"],
  docs: [
    "repo/docs/api/sql/data-loading.md",
    "repo/docs/sql/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
