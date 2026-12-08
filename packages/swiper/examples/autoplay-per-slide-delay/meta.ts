// swiper example: Autoplay Per-Slide Delay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Autoplay Per-Slide Delay",
  summary: "A data-swiper-autoplay attribute on a slide overrides the global delay while that slide is active. Here the slides hold for 600, 3000, 1500, 900 and 2500 ms, and each shows its own number.",
  section: "Autoplay",
  tags: ["autoplay","data-swiper-autoplay","delay","loop"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/autoplay/autoplay.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
