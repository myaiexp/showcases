// d3 example: Joining: key function against index
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Joining: key function against index",
  summary: "The same shuffled data bound twice. By index (top), element i is reused for whatever datum is now at position i, so every circle repaints in place. By key (bottom), each circle follows its own datum along the row.",
  section: "d3-selection",
  tags: ["selection.data","selection.join","selection.enter","selection.exit"],
  docs: [
    "repo/docs/d3-selection/joining.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
