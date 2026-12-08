// swiper example: Autoplay Progress Ring
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Autoplay Progress Ring",
  summary: "The autoplayTimeLeft event fires on every frame with the milliseconds left and the fraction of the delay remaining. This example turns that fraction into a conic-gradient ring and a seconds counter.",
  section: "Autoplay",
  tags: ["autoplay","autoplayTimeLeft","delay","loop"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/autoplay/autoplay.ts","repo/src/types/events.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
