// swiper example: One-Way Movement
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "One-Way Movement",
  summary:
    "oneWayMovement: true swipes only forward whichever way the finger goes, so a swipe to the right advances the looped slider just as a swipe to the left does.",
  section: "Parameters",
  tags: ["oneWayMovement", "loop", "swipeDirection", "realIndex"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
