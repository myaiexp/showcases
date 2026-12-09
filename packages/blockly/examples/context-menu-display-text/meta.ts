// blockly example: Dynamic Menu Text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Dynamic Menu Text",
  summary: "The item text is a function of the scope, so it names the block it was opened on, like \"Count children of controls_if (4)\". The panel shows it changing as you select other blocks.",
  section: "Context Menus",
  tags: ["displayText","Scope","getDescendants","ContextMenuRegistry"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx",
    "repo/packages/docs/docs/codelabs/context-menu-option/display-text.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
