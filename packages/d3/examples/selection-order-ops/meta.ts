// d3 example: Reordering: raise, lower, insert, clone, order, remove
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Reordering: raise, lower, insert, clone, order, remove",
  summary: "Overlapping cards painted in document order. Raise and lower move one in the stack, insert puts a new card before another, clone duplicates one, remove deletes it, and order() rearranges the DOM to match the data. A caption names each call.",
  section: "d3-selection",
  tags: ["selection.raise","selection.lower","selection.insert","selection.clone","selection.remove","selection.order","selection.append","selection.sort"],
  docs: [
    "repo/docs/d3-selection/modifying.md",
    "repo/docs/d3-selection/joining.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
