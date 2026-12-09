// blockly example: Menu Item with a Shortcut Hint
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Menu Item with a Shortcut Hint",
  summary: "A shortcut named in the context menu template is registered with the key L, and the menu item points at it, so the key appears as a hint. Selecting a block and pressing L logs it.",
  section: "Context Menus",
  tags: ["associatedKeyboardShortcut","ShortcutRegistry.register","keyCodes","KeyCodes.L"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx",
    "repo/packages/docs/docs/guides/configure/keyboard-shortcuts.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
