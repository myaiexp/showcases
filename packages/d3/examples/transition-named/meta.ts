// d3 example: Named transitions run side by side
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Named transitions run side by side",
  summary: "Transitions with different names on the same element do not cancel each other. A dot has a \"move\" transition and a \"pulse\" transition running at once; interrupting one name by selection.interrupt leaves the other going.",
  section: "d3-transition",
  tags: ["selection.transition","selection.interrupt","transition.attr","transition.on","active"],
  docs: [
    "repo/docs/d3-transition/selecting.md",
    "repo/docs/d3-transition/control-flow.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
