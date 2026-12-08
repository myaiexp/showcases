// quickdraw example: Export PNG
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Export PNG",
  summary:
    "editor.exportImage with controls for background, scale and margin. The PNG appears in an img beside the board on a checkerboard, so transparency shows, with its pixel size and bytes.",
  section: "Exporting images",
  tags: ["exportImage", "background", "scale", "margin"],
  docs: [
    "repo/apps/docs/content/export-images.mdx",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
