// blockly example: Add a Context Menu Item
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Add a Context Menu Item",
  summary: "A template with an id, display text, precondition and callback is registered, so every block menu in this workspace gains a \"Log block\" item. The panel lists the menu for the selected block.",
  section: "Context Menus",
  tags: ["ContextMenuRegistry.registry.register","id","displayText","preconditionFn","callback","unregister"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx",
    "repo/packages/docs/docs/codelabs/context-menu-option/add-a-context-menu-item.mdx",
    "repo/packages/docs/docs/codelabs/context-menu-option/callback.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
