// tegaki example: Steps: Shimmer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Steps: Shimmer",
  summary:
    "A plugin with steps asks for a cycle of drawings, and its geometry is called once per drawing with ctx.step saying which. The docs' shimmer nudges the ink up and down a little in turn; sliders set how many drawings, how fast and how far.",
  section: "Writing plugins",
  tags: ["steps","geometry","ctx.step"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
