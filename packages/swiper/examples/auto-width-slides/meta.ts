// swiper example: Auto Width Slides
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Auto Width Slides",
  summary:
    "A row of filter chips with slidesPerView 'auto': each slide keeps the width its label gives it, and slideToClickedSlide makes a clicked chip active.",
  section: "Parameters",
  tags: ["slidesPerView", "slidesSizesGrid", "slideToClickedSlide", "spaceBetween"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
