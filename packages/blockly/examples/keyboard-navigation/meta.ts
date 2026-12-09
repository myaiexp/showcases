// blockly example: Keyboard Navigation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Keyboard Navigation",
  summary: "Blockly can be driven without a mouse. Click the workspace or Tab to it, use the arrow keys to move over blocks and fields, T for the toolbox, M to move a block. The panel names the focused node.",
  section: "Keyboard & Focus",
  tags: ["getFocusManager","focusNode","getFocusedNode","keyboard navigation"],
  docs: [
    "repo/packages/docs/docs/guides/configure/keyboard-nav.mdx",
    "repo/packages/docs/docs/guides/configure/focus.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
