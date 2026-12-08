// swiper example: Nested Sliders
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Nested Sliders",
  summary:
    "Three albums in an outer slider, each holding its own picture slider. nested: true on the inner sliders makes them handle a swipe first, and the outer one takes over once an inner slider is at its end.",
  section: "Parameters",
  tags: ["nested", "touchEventsTarget", "pagination"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
