// quickdraw example: Editing Keys
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Editing Keys",
  summary:
    "On a sample board a hand presses ⌘A, Esc, ⌘D, arrows with and without Shift, ] and [, Backspace, ⌘Z and ⇧⌘Z, with a caption and a selection and history readout for each.",
  section: "Keyboard shortcuts",
  tags: ["keyboard", "selectAll", "duplicateSelection", "bringToFront", "sendToBack", "deleteSelection"],
  docs: [
    "repo/apps/docs/content/shortcuts.mdx",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
