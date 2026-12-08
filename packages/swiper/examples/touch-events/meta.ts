// swiper example: Touch Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Touch Events",
  summary:
    "The touch event sequence of one drag, touchStart, sliderFirstMove, many sliderMove and touchEnd, with swiper.touches startX, currentX and diff read at each step and the drag distance drawn as a bar.",
  section: "Events",
  tags: ["touchStart", "sliderFirstMove", "sliderMove", "touchEnd", "tap", "touches"],
  docs: [
    "repo/src/types/events.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
