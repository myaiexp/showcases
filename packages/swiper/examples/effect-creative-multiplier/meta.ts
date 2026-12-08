// swiper example: Creative Progress Multiplier
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Creative Progress Multiplier",
  summary:
    "progressMultiplier multiplies how far along the transform a slide is. At 1 the slide arrives at the full prev/next transform; at 2 it overshoots by double, at 0.5 it only gets halfway.",
  section: "Creative Effect",
  tags: ["creativeEffect", "effect", "creativeEffect.progressMultiplier", "rotate", "translate"],
  docs: [
    "repo/src/modules/effect-creative/effect-creative.ts",
    "repo/src/modules/effect-creative/effect-creative.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
