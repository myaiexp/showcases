// d3 example: Staggering with delay and duration functions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Staggering with delay and duration functions",
  summary: "transition.delay and transition.duration take functions of the datum and its index, so a single call staggers a whole row. Switch the delay rule to see bars ripple from the left, the centre, a random order or by value.",
  section: "d3-transition",
  tags: ["transition.delay","transition.duration","transition.attr","selection.transition"],
  docs: [
    "repo/docs/d3-transition/timing.md",
    "repo/docs/d3-transition/modifying.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
