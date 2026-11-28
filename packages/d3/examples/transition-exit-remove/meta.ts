// d3 example: Enter, update and exit with transitions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Enter, update and exit with transitions",
  summary: "A join whose exit and enter animate: leaving circles shrink and fade, then are removed by transition.remove at the end; new ones grow in; survivors glide to their new slots. A key function keeps each circle tied to its id.",
  section: "d3-transition",
  tags: ["transition.remove","selection.join","selection.transition","transition.attr","transition.style","transition.delay"],
  docs: [
    "repo/docs/d3-transition/modifying.md",
    "repo/docs/d3-selection/joining.md",
    "repo/docs/d3-transition/timing.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
