// swiper example: Autoplay Disable on Interaction
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Autoplay Disable on Interaction",
  summary: "With disableOnInteraction true, the first swipe or programmatic slide change stops autoplay completely, and it stays off until start() is called. With false the timer just restarts after the swipe.",
  section: "Autoplay",
  tags: ["autoplay","disableOnInteraction","autoplayStop","start"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/autoplay/autoplay.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
