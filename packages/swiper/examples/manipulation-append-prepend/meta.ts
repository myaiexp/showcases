// swiper example: Manipulation Append and Prepend
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Manipulation Append and Prepend",
  summary: "swiper.appendSlide adds a slide after the last one and swiper.prependSlide before the first, and Swiper updates itself. Prepending keeps the current slide in view by shifting the active index.",
  section: "Manipulation",
  tags: ["appendSlide","prependSlide","slides","activeIndex"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/manipulation/manipulation.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
