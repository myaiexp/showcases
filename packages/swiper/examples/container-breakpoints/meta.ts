// swiper example: Container Breakpoints
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Container Breakpoints",
  summary:
    "Responsive breakpoints measured on the slider itself: with breakpointsBase 'container', slidesPerView and spaceBetween switch as the .swiper element crosses 240, 400 and 560 px, and the breakpoint event fires.",
  section: "Parameters",
  tags: ["breakpoints", "breakpointsBase", "breakpoint", "slidesPerView"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
