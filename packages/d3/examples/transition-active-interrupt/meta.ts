// d3 example: selection.interrupt and d3.active
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "selection.interrupt and d3.active",
  summary: "A loop built with d3.active: each transition's end handler schedules the next from the one that is running, so the cycle never stacks. A button calls selection.interrupt to freeze the dots where they are, and then selection.transition to restart them.",
  section: "d3-transition",
  tags: ["active","selection.interrupt","interrupt","transition.on","transition.transition","selection.transition"],
  docs: [
    "repo/docs/d3-transition/control-flow.md",
    "repo/docs/d3-transition/selecting.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
