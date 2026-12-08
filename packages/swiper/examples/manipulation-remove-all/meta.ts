// swiper example: Manipulation Remove All Slides
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Manipulation Remove All Slides",
  summary: "swiper.removeAllSlides() clears every slide at once, leaving a working but empty slider. Appending an array of new slides afterwards fills it again, which is how to replace content in place.",
  section: "Manipulation",
  tags: ["removeAllSlides","appendSlide","slides"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/manipulation/manipulation.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
