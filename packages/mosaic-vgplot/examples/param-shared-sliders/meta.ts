// mosaic-vgplot example: Two sliders on one Param
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Two sliders on one Param",
  summary:
    "Two sliders with different ranges both write the same Param and both follow it. Dragging one moves the other, and the dots track the shared value.",
  section: "Core: Params",
  tags: ["Param.value", "slider", "hconcat", "addEventListener"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/param.md",
    "repo/docs/api/inputs/slider.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
