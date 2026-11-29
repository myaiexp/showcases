// mosaic-vgplot example: errorbarY
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "errorbarY",
  summary: "Mean body mass per species with a 95 percent error bar, both computed in DuckDB from the mean and standard error. A slider sets the ci option.",
  section: "Marks",
  tags: ["errorbarY", "errorbarX", "ci", "avg", "barY", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
