// tegaki example: attach and redraw: Async Bitmap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "attach and redraw: Async Bitmap",
  summary:
    "A plugin's attach hook sets up what it needs and returns the function that releases it. This one builds a star ImageBitmap from an OffscreenCanvas after a short delay and calls redraw() so a paused frame stamps stars at the pens; the cleanup closes the bitmap.",
  section: "Writing plugins",
  tags: ["attach","redraw","ImageBitmap","OffscreenCanvas"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
