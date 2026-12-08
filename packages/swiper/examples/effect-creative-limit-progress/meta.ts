// swiper example: Creative Limit Progress
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Creative Limit Progress",
  summary:
    "limitProgress caps the progress used for the transform at that many slides. At 1 every slide beyond the neighbours looks the same as the neighbour; at 3 the transform keeps growing out to three slides on each side.",
  section: "Creative Effect",
  tags: ["creativeEffect", "effect", "creativeEffect.limitProgress", "centeredSlides", "slidesPerView"],
  docs: [
    "repo/src/modules/effect-creative/effect-creative.ts",
    "repo/src/modules/effect-creative/effect-creative.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
