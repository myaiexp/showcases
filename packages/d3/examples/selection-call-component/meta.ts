// d3 example: call: a reusable chart function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "call: a reusable chart function",
  summary: "A sparkline written once as a function of a selection and applied to four groups with selection.call. Each call passes its own data, colour and label, and a second call redraws the same group in place.",
  section: "d3-selection",
  tags: ["selection.call","selection.append","selection.each","d3.line","d3.area"],
  docs: [
    "repo/docs/d3-selection/control-flow.md",
    "repo/docs/d3-selection/modifying.md",
    "repo/docs/d3-shape/area.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
