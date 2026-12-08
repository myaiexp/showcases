// swiper example: Creative Transform Origin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Creative Transform Origin",
  summary:
    "Each prev/next transform can set an origin. Rotating around the left or right edge gives a door swing, around the bottom a fan; the same rotate looks different for each origin.",
  section: "Creative Effect",
  tags: ["creativeEffect", "effect", "creativeEffect.origin", "creativeEffect.rotate"],
  docs: [
    "repo/src/modules/effect-creative/effect-creative.ts",
    "repo/src/modules/effect-creative/effect-creative.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
