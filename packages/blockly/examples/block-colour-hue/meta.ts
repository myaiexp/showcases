// blockly example: Block Colour by Hue
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Block Colour by Hue",
  summary: "Every block in the program is recoloured with setColour(hue). Drag the slider through the colour wheel; shadow and border colours are derived from the hue.",
  section: "Appearance",
  tags: ["setColour","hue","shadow blocks"],
  docs: [
    "repo/packages/docs/docs/guides/configure/appearance/block-colour.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
