// swiper example: Loop Mode
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Loop Mode",
  summary:
    "loop: true makes the slider endless in both directions by moving slide elements around as you go. The readout shows activeIndex (a DOM position) beside realIndex (the original slide), and slideToLoop() goes by realIndex.",
  section: "Parameters",
  tags: ["loop", "realIndex", "activeIndex", "slideToLoop", "loopFix"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
    "repo/src/types/events.ts",
    "repo/src/pages/blog/swiper-v11-back-to-basics.mdx",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
