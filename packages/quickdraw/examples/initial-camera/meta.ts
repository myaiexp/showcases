// quickdraw example: Initial Camera
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Initial Camera",
  summary:
    "Three boards share one store but open with different camera options: the corner at 100%, the whole drawing, and a zoomed-in detail. A stroke keeps growing in all three at once.",
  section: "Plain JavaScript",
  tags: ["camera", "store", "Store"],
  docs: [
    "repo/apps/docs/content/core.mdx",
    "repo/packages/core/src/editor.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
