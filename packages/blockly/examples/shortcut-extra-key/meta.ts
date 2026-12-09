// blockly example: Map an Extra Key to a Shortcut
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Map an Extra Key to a Shortcut",
  summary: "A shortcut starts with the key G; addKeyMapping then binds H to it too and removeKeyMapping takes it off again. Toggle the second key and press either one on a focused block.",
  section: "Keyboard & Focus",
  tags: ["addKeyMapping","removeKeyMapping","ShortcutRegistry","KeyCodes"],
  docs: [
    "repo/packages/docs/docs/guides/configure/keyboard-shortcuts.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
