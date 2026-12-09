// blockly example: A Custom Keyboard Shortcut
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A Custom Keyboard Shortcut",
  summary: "The docs' logFields shortcut: press L on a focused block and every named field value on it is logged. The shortcut only applies to blocks of this workspace.",
  section: "Keyboard & Focus",
  tags: ["ShortcutRegistry.register","preconditionFn","callback","keyCodes","focusedNode"],
  docs: [
    "repo/packages/docs/docs/guides/configure/keyboard-shortcuts.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
