// swiper example: Slides per Group
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Slides per Group",
  summary:
    "slidesPerGroup: 3 makes every swipe, arrow click and slideNext() move three slides at once, and pagination shows one bullet per group.",
  section: "Parameters",
  tags: ["slidesPerGroup", "slidesPerView", "snapIndex", "snapGrid", "navigation", "pagination"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
