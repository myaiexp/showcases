// blockly example: Shortcuts with Modifier Keys
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Shortcuts with Modifier Keys",
  summary: "A shortcut for Ctrl+K (Cmd+K on a Mac) is made with createSerializedKey and CTRL_CMD, and a second one for Shift+K. Each toggles a different block state on the focused block.",
  section: "Keyboard & Focus",
  tags: ["createSerializedKey","KeyCodes.CTRL_CMD","KeyCodes.SHIFT","setCollapsed","setEnabled"],
  docs: [
    "repo/packages/docs/docs/guides/configure/keyboard-shortcuts.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
