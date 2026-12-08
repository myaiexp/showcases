// swiper example: Manipulation Add Slide at Index
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Manipulation Add Slide at Index",
  summary: "swiper.addSlide(index, slide) puts a new slide before the slide currently at index, shifting the rest along. The slider picks the index, and the numbers on the slides show where each new one landed.",
  section: "Manipulation",
  tags: ["addSlide","slides","activeIndex"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/manipulation/manipulation.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
