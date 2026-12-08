// quickdraw example: Shortcut Overlay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Shortcut Overlay",
  summary:
    "Pressing ? makes the editor emit help, and the toolbar UI lists every shortcut on the board; Esc closes it. A button emits the same event.",
  section: "Keyboard shortcuts",
  tags: ["help", "editor.emit", "keyboard", "buildUI"],
  docs: [
    "repo/apps/docs/content/shortcuts.mdx",
    "repo/packages/core/src/ui.js",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
