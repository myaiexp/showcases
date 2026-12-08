// tegaki example: Text Gradient Angle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Text Gradient Angle",
  summary:
    "globalGradientPlugin lays one linear gradient across the whole text, like background-clip: text, and angle sets its direction in degrees: 0 runs left to right, 90 top to bottom. A slider turns it.",
  section: "Style plugins",
  tags: ["globalGradientPlugin","colors","angle"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
