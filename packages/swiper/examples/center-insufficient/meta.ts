// swiper example: Center Insufficient Slides
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Center Insufficient Slides",
  summary:
    "Two rows with slidesPerView: 4 and too few slides: the default left-aligns them, centerInsufficientSlides centres them. The example swaps the slides and calls update().",
  section: "Parameters",
  tags: ["centerInsufficientSlides", "slidesPerView", "update", "isLocked"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
