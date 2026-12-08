// tegaki example: Annotate When and Roughness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Annotate When and Roughness",
  summary:
    "annotatePlugin when 'after' draws every mark once the whole text is written, while 'each' draws a mark as soon as its word is written and holds the writing back for it. A roughness slider moves the hand from ruler-straight to dashed off.",
  section: "Style plugins",
  tags: ["annotatePlugin","when","roughness"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
