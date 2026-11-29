// mosaic-vgplot example: nearestX
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "nearestX",
  summary: "Hover the stock chart: nearestX writes the closest date into a selection and a rule, a dot and a label filtered by it follow the pointer, all drawn from the same table.",
  section: "Interactors",
  tags: ["nearestX", "Selection.single", "filterBy", "ruleX", "dot", "text"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
