// d3 example: transition.end and transition events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "transition.end and transition events",
  summary: "transition.end returns a promise that resolves when every element finishes, so a choreography reads as straight-line async code with await. A running log lists each step and the start, end and interrupt events that transition.on fired.",
  section: "d3-transition",
  tags: ["transition.end","transition.on","transition.attr","selection.interrupt","selection.transition"],
  docs: [
    "repo/docs/d3-transition/control-flow.md",
    "repo/docs/d3-transition/selecting.md",
    "repo/docs/d3-transition/modifying.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
