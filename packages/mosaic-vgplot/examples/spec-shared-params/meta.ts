// mosaic-vgplot example: Two specs sharing a params Map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Two specs sharing a params Map",
  summary:
    "astToDOM takes a params Map. Passing the same Map to two separately parsed specs makes them share the selection they both name, so a brush in the first filters the second.",
  section: "Spec",
  tags: ["parseSpec", "astToDOM", "params", "Selection.intersect", "intervalX", "filterBy"],
  docs: [
    "repo/docs/api/spec/parser-generators.md",
    "repo/docs/api/spec/format.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
