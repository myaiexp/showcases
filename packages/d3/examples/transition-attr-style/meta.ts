// d3 example: Transitions of attributes and styles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Transitions of attributes and styles",
  summary: "A grid of squares moving between two states with transition.attr and transition.style: position, size, rotation, fill, and opacity are interpolated by the type of their values, colours through RGB and numbers linearly. Each cycle's target is a fresh random state.",
  section: "d3-transition",
  tags: ["selection.transition","transition.attr","transition.style","transition.duration","transition.ease"],
  docs: [
    "repo/docs/d3-transition/modifying.md",
    "repo/docs/d3-transition/timing.md",
    "repo/docs/d3-transition/selecting.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
