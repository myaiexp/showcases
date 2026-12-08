// quickdraw example: Initial Pen Styles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Initial Pen Styles",
  summary:
    "Three boards created with different styles options (colour, size, dash, fill, font) get the same two gestures from a scripted pen. The drawings differ only because of the option, no setStyle call.",
  section: "Plain JavaScript",
  tags: ["styles", "createQuickdraw", "Styles"],
  docs: [
    "repo/apps/docs/content/core.mdx",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
