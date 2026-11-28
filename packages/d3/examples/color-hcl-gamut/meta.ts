// d3 example: Chroma against hue in HCL
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Chroma against hue in HCL",
  summary: "A slice of CIE LCh at a chosen lightness: hue round the x axis, chroma up the y. d3.hcl makes each colour; color.displayable() says whether sRGB can show it, and the cells it cannot are dimmed. The slice sweeps through lightness.",
  section: "d3-color",
  tags: ["hcl","lch","color.displayable","color.formatHex","hcl.l"],
  docs: ["repo/docs/d3-color.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
