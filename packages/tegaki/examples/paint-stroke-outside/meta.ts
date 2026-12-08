// tegaki example: paintStroke Outside the Engine
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "paintStroke Outside the Engine",
  summary:
    "paintStroke(stroke) is the default painter that ends every paint chain, and it works on any canvas. Beside the engine, a canvas of our own takes the same frameAt strokes and paints each twice: a wide pink pass and a gradient ink pass.",
  section: "Helpers",
  tags: ["paintStroke","frameAt","StrokePath.map"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
