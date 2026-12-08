// tegaki example: Line Boil Idle and FPS
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Line Boil Idle and FPS",
  summary:
    "boilPlugin only boils while the text writes unless idle is on, which keeps redrawing the finished text. Sliders set drawings per cycle and fps, so you can go from smooth animation on twos to a choppy eight a second.",
  section: "Style plugins",
  tags: ["boilPlugin","idle","fps","drawings"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
