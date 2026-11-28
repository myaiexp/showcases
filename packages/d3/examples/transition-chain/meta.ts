// d3 example: Chained transitions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Chained transitions",
  summary: "transition.transition() schedules the next one to start when the previous ends. A ball slides right, then drops, then grows and turns pink, then returns, each step its own duration and ease, all from one chain of calls.",
  section: "d3-transition",
  tags: ["transition.transition","selection.transition","transition.duration","transition.ease","transition.delay","transition.attr"],
  docs: [
    "repo/docs/d3-transition/selecting.md",
    "repo/docs/d3-transition/timing.md",
    "repo/docs/d3-transition/modifying.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
