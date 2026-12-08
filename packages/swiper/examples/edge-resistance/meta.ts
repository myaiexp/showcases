// swiper example: Edge Resistance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Edge Resistance",
  summary:
    "Three rows pulled past their first slide: resistanceRatio 0.85 gives a soft rubber band, 0.3 a stiff one, and resistance: false lets the slider follow freely.",
  section: "Parameters",
  tags: ["resistance", "resistanceRatio", "sliderMove", "translate"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
