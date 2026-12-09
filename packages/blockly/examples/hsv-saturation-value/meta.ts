// blockly example: HSV Saturation and Value
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "HSV Saturation and Value",
  summary: "Hue colours are drawn at a fixed saturation and value. Two sliders change them for the blocks painted afterwards; the defaults are put back after each paint.",
  section: "Appearance",
  tags: ["utils.colour.setHsvSaturation","utils.colour.setHsvValue","setColour"],
  docs: [
    "repo/packages/docs/docs/guides/configure/appearance/colour-formats.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
