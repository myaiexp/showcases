// tegaki example: Stroke Gradient Colors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stroke Gradient Colors",
  summary:
    "Give strokeGradientPlugin a list of hex colors and each stroke runs through them in order instead of the rainbow. Three colour pickers rebuild the list, and the glyphs still start the run at different places.",
  section: "Style plugins",
  tags: ["strokeGradientPlugin","colors"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
