// blockly example: Colour References
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Colour References",
  summary: "Blocks reference a colour constant with %{BKY_APREF_ROOM_HUE}. Changing the one message and repainting recolours all of them; built-in hues such as LOGIC_HUE work the same way.",
  section: "Appearance",
  tags: ["%{BKY_}","Blockly.Msg","setColour","LOGIC_HUE"],
  docs: [
    "repo/packages/docs/docs/guides/configure/appearance/colour-formats.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
