// d3 example: d3.transition: one timeline, many selections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "d3.transition: one timeline, many selections",
  summary: "A transition made with d3.transition and passed to selection.transition gives unrelated elements the same duration, delay and ease. A bar chart, a dial and a text counter move in one beat, and the first selection to be told wins the timing.",
  section: "d3-transition",
  tags: ["transition","selection.transition","transition.duration","transition.ease","transition.attr","transition.textTween"],
  docs: [
    "repo/docs/d3-transition/selecting.md",
    "repo/docs/d3-transition/timing.md",
    "repo/docs/d3-transition/modifying.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
