// blockly example: Disable a Block Context Menu
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Disable a Block Context Menu",
  summary: "A custom block is defined with enableContextMenu: false, so right-clicking it does nothing. A stock block beside it has its menu switched off by setting contextMenu to false in code.",
  section: "Context Menus",
  tags: ["enableContextMenu","contextMenu","defineBlocksWithJsonArray"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
