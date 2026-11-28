// d3 example: transition.easeVarying: a different ease per element
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "transition.easeVarying: a different ease per element",
  summary: "easeVarying takes a factory called for each element, so each can get its own easing, here a power ease whose exponent grows along the row. The curves fan out from linear to sharp while all the dots arrive together.",
  section: "d3-transition",
  tags: ["transition.easeVarying","transition.ease","easePolyInOut","poly.exponent","selection.transition"],
  docs: [
    "repo/docs/d3-transition/timing.md",
    "repo/docs/d3-ease.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
