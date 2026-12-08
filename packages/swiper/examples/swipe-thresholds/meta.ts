// swiper example: Swipe Thresholds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swipe Thresholds",
  summary:
    "How Swiper judges a swipe: a quick flick under longSwipesMs changes slide on any distance past threshold, a slow drag only past longSwipesRatio of the slide. Toggle shortSwipes and longSwipes to feel each alone.",
  section: "Parameters",
  tags: ["shortSwipes", "longSwipes", "longSwipesRatio", "longSwipesMs", "threshold", "touches", "touchEnd"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/types/events.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
