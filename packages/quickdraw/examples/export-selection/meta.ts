// quickdraw example: Export the Selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Export the Selection",
  summary:
    "exportImage with ids: new Set(editor.selection) and a transparent background exports just the selected shapes. The card selects shapes in turn; in the full view, click or marquee-select your own.",
  section: "Exporting images",
  tags: ["exportImage", "ids", "selection", "setSelection"],
  docs: [
    "repo/apps/docs/content/export-images.mdx",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
