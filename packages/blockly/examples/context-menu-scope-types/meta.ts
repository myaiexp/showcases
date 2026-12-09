// blockly example: Menu Items by Component Type
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Menu Items by Component Type",
  summary: "One template shows on blocks, on the workspace background, or on neither, by testing the type of the focused node. For blocks it is enabled only for if blocks and disabled for the rest.",
  section: "Context Menus",
  tags: ["Scope","focusedNode","BlockSvg","WorkspaceSvg","'enabled' | 'disabled' | 'hidden'"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx",
    "repo/packages/docs/docs/codelabs/context-menu-option/precondition-node-type.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
