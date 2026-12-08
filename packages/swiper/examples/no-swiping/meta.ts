// swiper example: No Swiping
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "No Swiping",
  summary:
    "A custom bar inside each slide stays draggable because its element has the swiper-no-swiping class: with noSwiping on, presses there never start a swipe, while the rest of the slide still swipes.",
  section: "Parameters",
  tags: ["noSwiping", "noSwipingClass", "swiper-no-swiping"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/events/onTouchStart.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
