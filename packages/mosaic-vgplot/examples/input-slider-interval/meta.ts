// mosaic-vgplot example: slider with a range from a column
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "slider with a range from a column",
  summary:
    "A slider given a table and column reads its min and max from the data. With select 'interval' it publishes an interval from the minimum to its value, so the dots up to that mass stay.",
  section: "Inputs",
  tags: ["slider", "from", "column", "select", "interval", "Selection.single", "filterBy"],
  docs: [
    "repo/docs/api/inputs/slider.md",
    "repo/docs/inputs/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
