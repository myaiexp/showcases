// swiper example: Swiper Element .swiper Instance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swiper Element .swiper Instance",
  summary:
    "Once initialised, element.swiper is the ordinary Swiper instance: call slideNext, slideTo or changeDirection, and read activeIndex, progress and size from it.",
  section: "Swiper Element",
  tags: ["element.swiper", "slideNext", "slideTo", "changeDirection", "progress"],
  docs: [
    "repo/src/pages/element.mdx",
    "repo/src/swiper-element.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
