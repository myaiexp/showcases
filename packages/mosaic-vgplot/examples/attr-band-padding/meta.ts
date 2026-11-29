// mosaic-vgplot example: Band padding
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Band padding",
  summary: "A band scale for weather types, with sliders for xPaddingInner and xPaddingOuter. Padding is the share of each band left empty between and around the bars.",
  section: "Plots & attributes",
  tags: ["xPaddingInner", "xPaddingOuter", "xAlign", "barY", "count", "slider"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
