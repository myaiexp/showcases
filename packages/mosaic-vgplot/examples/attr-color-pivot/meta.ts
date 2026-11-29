// mosaic-vgplot example: Diverging pivot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Diverging pivot",
  summary: "Change in income inequality between 1980 and 2015 on a diverging scale. A slider moves colorPivot and the neutral colour slides along the ramp.",
  section: "Plots & attributes",
  tags: ["colorPivot", "colorScheme", "colorSymmetric", "slider"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
