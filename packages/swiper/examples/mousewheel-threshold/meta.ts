// swiper example: Mousewheel Thresholds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mousewheel Thresholds",
  summary: "thresholdDelta is the smallest wheel movement that may change a slide, and thresholdTime the shortest gap between changes in ms. Weak ticks, such as a lightly touched trackpad, are ignored while a firm scroll still counts.",
  section: "Mousewheel Control",
  tags: ["mousewheel","thresholdDelta","thresholdTime"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/mousewheel/mousewheel.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
