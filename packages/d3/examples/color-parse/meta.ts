// d3 example: Parsing colour strings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Parsing colour strings",
  summary: "d3.color(specifier) reads named colours, hex, rgb(), hsl() and CSS Color 4 forms and returns an rgb or hsl object, or null when it cannot. The card cycles a list of specifiers; the full view parses whatever you type, and shows .rgb(), .opacity and .displayable().",
  section: "d3-color",
  tags: ["color","color.rgb","color.opacity","color.displayable","rgb","hsl"],
  docs: ["repo/docs/d3-color.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
