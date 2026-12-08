// swiper example: Autoplay Reverse Direction
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Autoplay Reverse Direction",
  summary: "With reverseDirection the timer calls slidePrev instead of slideNext, so the slides travel the other way. The setting is read at every step, so the toggle flips a running autoplay.",
  section: "Autoplay",
  tags: ["autoplay","reverseDirection","loop","realIndex"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/autoplay/autoplay.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
