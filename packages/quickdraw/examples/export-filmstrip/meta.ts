// quickdraw example: Export Filmstrip
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Export Filmstrip",
  summary:
    "A scripted hand draws a small scene stroke by stroke, and every second stroke exportImage captures the board into a growing filmstrip of PNG frames.",
  section: "Highlights",
  tags: ["exportImage", "scale", "margin", "setTool"],
  docs: [
    "repo/apps/docs/content/export-images.mdx",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
