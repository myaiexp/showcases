// blockly example: A Custom Duplicate Shortcut
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A Custom Duplicate Shortcut",
  summary: "The shortcut D duplicates the selected block with an offset by copying and pasting through the clipboard namespace. It is registered for this workspace and removed when the example closes.",
  section: "Copy & Paste",
  tags: ["ShortcutRegistry.register","clipboard.copy","clipboard.paste","KeyCodes.D"],
  docs: [
    "repo/packages/docs/docs/guides/configure/copy-paste.mdx",
    "repo/packages/docs/docs/guides/configure/keyboard-shortcuts.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
