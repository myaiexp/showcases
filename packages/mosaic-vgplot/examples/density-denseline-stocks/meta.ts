// mosaic-vgplot example: denseLine on stock series
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "denseLine on stock series",
  summary: "Five stocks' closing prices as one line-density image, with a bandwidth slider that smooths it. denseLine needs a z channel naming the series.",
  section: "Density marks",
  tags: ["denseLine", "bandwidth", "z", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
