// tegaki example: Steps: Neon Flicker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Steps: Neon Flicker",
  summary:
    "A plugin can use steps purely as a clock for painting. This neon plugin dims random strokes on each of 240 steps, in a pattern that repeats exactly; paintOnly keeps its geometry from being run per step, and idle keeps it flickering after the text is written.",
  section: "Writing plugins",
  tags: ["steps","paintOnly","idle","seededRandom"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
