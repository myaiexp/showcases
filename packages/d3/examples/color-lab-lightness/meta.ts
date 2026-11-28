// d3 example: Equal HSL lightness, unequal Lab lightness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Equal HSL lightness, unequal Lab lightness",
  summary: "Twelve hues all at hsl lightness 0.5, shown as swatches and as bars of their CIE Lab L*. d3.lab and d3.gray expose how uneven 'the same lightness' really is; the grey chip beneath each hue is d3.gray(L*) for comparison.",
  section: "d3-color",
  tags: ["lab","gray","hsl","lab.l","color.formatHex"],
  docs: ["repo/docs/d3-color.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
