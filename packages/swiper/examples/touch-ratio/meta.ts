// swiper example: Touch Ratio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Touch Ratio",
  summary:
    "The same 90px drag on three rows: touchRatio 0.5 moves the slider half as far, 1 moves it with the finger and 2 twice as far.",
  section: "Parameters",
  tags: ["touchRatio", "sliderMove", "translate"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
