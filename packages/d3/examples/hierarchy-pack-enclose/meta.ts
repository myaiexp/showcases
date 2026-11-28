// d3 example: packEnclose: the smallest enclosing circle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "packEnclose: the smallest enclosing circle",
  summary: "d3.packEnclose returns the smallest circle that contains a set of circles, as {x, y, r}. Drifting discs are enclosed as they move, and the enclosing circle follows them; the full view lets you drag a disc and watch the enclosure grow and shrink with the one that touches it.",
  section: "d3-hierarchy",
  tags: ["packEnclose","packSiblings","drag","selection.join"],
  docs: ["repo/docs/d3-hierarchy/pack.md","repo/docs/d3-drag.md","repo/docs/d3-selection/joining.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
