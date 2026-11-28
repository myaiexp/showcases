// d3 example: transition.selection, merge, filter and select
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "transition.selection, merge, filter and select",
  summary: "A transition is derived from a selection and back again. Here the odd bars are filtered into their own transition, the rest merged back with transition.merge, and transition.selection hands over the underlying selection to set a plain attribute after the animation.",
  section: "d3-transition",
  tags: ["transition.selection","transition.merge","transition.filter","transition.select","transition.selectAll","transition.size","transition.empty","selection.transition"],
  docs: [
    "repo/docs/d3-transition/selecting.md",
    "repo/docs/d3-transition/control-flow.md",
    "repo/docs/d3-transition/timing.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
