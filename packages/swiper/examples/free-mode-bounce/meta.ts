// swiper example: Free Mode Bounce
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Free Mode Bounce",
  summary: "When a flick carries past the first or last slide, momentumBounce lets the row overshoot and spring back. momentumBounceRatio sets how far it may go; with bounce off it stops hard at the edge.",
  section: "Free Mode",
  tags: ["freeMode","momentumBounce","momentumBounceRatio","resistanceRatio"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/free-mode/free-mode.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
