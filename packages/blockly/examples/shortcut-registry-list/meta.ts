// blockly example: The Shortcut Registry
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The Shortcut Registry",
  summary: "The registry is inspectable: this panel lists each default shortcut name with the keys that trigger it. Useful for building a shortcut help screen.",
  section: "Keyboard & Focus",
  tags: ["ShortcutRegistry.getRegistry","getKeyMap","serialized key"],
  docs: [
    "repo/packages/docs/docs/guides/configure/keyboard-shortcuts.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
