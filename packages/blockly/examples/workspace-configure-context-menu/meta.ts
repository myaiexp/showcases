// blockly example: Workspace Context Menu Hook
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Workspace Context Menu Hook",
  summary: "The workspace background menu is extended through configureContextMenu, which pushes a \"Hello, World!\" item and a \"Count blocks\" item onto the list.",
  section: "Context Menus",
  tags: ["configureContextMenu","menuOptions","ContextMenuOption"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
