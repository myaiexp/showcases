// swiper example: Visible Slides
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Visible Slides",
  summary:
    "watchSlidesProgress tracks each slide's place in view and adds swiper-slide-visible to any slide partly in view and swiper-slide-fully-visible to whole ones; CSS on those classes dims the rest.",
  section: "Parameters",
  tags: ["watchSlidesProgress", "slideVisibleClass", "slideFullyVisibleClass", "setProgress"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
