// mosaic-vgplot example: slider with point selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "slider with point selection",
  summary:
    "With the default select 'point', the slider publishes an equality predicate. Sliding through flipper lengths highlights the penguins with exactly that length.",
  section: "Inputs",
  tags: ["slider", "select", "point", "field", "highlight", "Selection.single"],
  docs: [
    "repo/docs/api/inputs/slider.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
