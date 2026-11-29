// mosaic-vgplot example: slider options: min, max, step, value, width
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "slider options: min, max, step, value, width",
  summary:
    "A hand-configured slider with label, min, max, step, initial value and width, bound to a Param. The Param sits inside gt(), so the colour of every dot tracks the threshold.",
  section: "Inputs",
  tags: ["slider", "min", "max", "step", "value", "width", "label", "Param.value", "gt"],
  docs: [
    "repo/docs/api/inputs/slider.md",
    "repo/docs/api/core/param.md",
    "repo/docs/api/sql/operators.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
