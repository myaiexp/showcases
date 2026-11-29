// mosaic-vgplot example: Margins from a slider
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Margins from a slider",
  summary: "One margin Param feeds the plot's margin attribute. Drag the slider and the frame, axes and labels reflow around the dots without a new query.",
  section: "Plots & attributes",
  tags: ["margin", "Param.value", "slider", "dot"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
