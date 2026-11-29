// mosaic-vgplot example: regressionY with a confidence band
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "regressionY with a confidence band",
  summary: "A linear fit of penguin body mass on flipper length per species, computed in DuckDB with one aggregate query. A slider sets ci, the confidence level of the band.",
  section: "Marks",
  tags: ["regressionY", "ci", "precision", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
