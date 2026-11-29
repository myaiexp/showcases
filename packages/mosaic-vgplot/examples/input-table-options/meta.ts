// mosaic-vgplot example: table: columns, width, align, format, height
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "table: columns, width, align, format, height",
  summary:
    "A table lists chosen columns with per-column pixel widths, alignment and format functions, and scrolls inside its height. More rows load as you scroll.",
  section: "Inputs",
  tags: ["table", "columns", "width", "align", "format", "height", "rowBatch", "maxWidth"],
  docs: [
    "repo/docs/inputs/index.md",
    "repo/docs/api/inputs/table.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
