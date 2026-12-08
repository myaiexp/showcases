// quickdraw example: Not in Exports
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Not in Exports",
  summary:
    "The live board wears the corner mark, and editor.exportImage() of the same drawing, shown beside it as an img, has none: the mark is interface, not document. Blob URLs are revoked on cleanup.",
  section: "The corner mark",
  tags: ["watermark", "exportImage", "URL.createObjectURL"],
  docs: [
    "repo/apps/docs/content/watermark.mdx",
    "repo/apps/docs/content/export-images.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
