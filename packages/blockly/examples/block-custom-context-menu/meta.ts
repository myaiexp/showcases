// blockly example: Per-block Context Menu
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Per-block Context Menu",
  summary: "After the registry builds a block menu, a block's own customContextMenu function can change the array. The first block here gets a \"Set to 30 degrees\" item and loses its comment option.",
  section: "Context Menus",
  tags: ["customContextMenu","ContextMenuOption","text","enabled","callback"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
