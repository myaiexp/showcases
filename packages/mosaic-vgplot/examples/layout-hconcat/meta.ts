// mosaic-vgplot example: hconcat puts views side by side
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "hconcat puts views side by side",
  summary:
    "hconcat places views in a row. A scatterplot and a histogram sit side by side, linked by a brush in the scatterplot.",
  section: "Layout",
  tags: ["hconcat", "intervalXY", "Selection.intersect", "filterBy"],
  docs: [
    "repo/docs/api/vgplot/layout.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
