// swiper example: Creative Stack Over
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Creative Stack Over",
  summary:
    "The creative effect takes a transform for the slides before (prev) and after (next) the active one. Here next starts 100% to the right and covers the previous slide, which only drifts back and darkens with shadow.",
  section: "Creative Effect",
  tags: ["creativeEffect", "effect", "creativeEffect.prev", "creativeEffect.next", "creativeEffect.shadow", "translate"],
  docs: [
    "repo/src/modules/effect-creative/effect-creative.ts",
    "repo/src/modules/effect-creative/effect-creative.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
