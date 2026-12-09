// blockly example: Optional Navigation Shortcuts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Optional Navigation Shortcuts",
  summary: "The optional shortcuts (Home, End, Page Up, Page Down, Ctrl+Home, Ctrl+End) are switched on for this workspace. The panel lists the shortcut names the call added to the registry.",
  section: "Keyboard & Focus",
  tags: ["ShortcutItems.registerNavigationShortcuts","ShortcutRegistry.getRegistry","Page Up","Home"],
  docs: [
    "repo/packages/docs/docs/guides/configure/keyboard-nav.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
