// swiper example: Swiper Size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swiper Size",
  summary:
    "Swiper has no size of its own: the .swiper element's CSS width and height set it. Change them and the ResizeObserver re-measures the slides and fires resize.",
  section: "Getting Started",
  tags: ["resizeObserver", "resize", "width", "height"],
  docs: [
    "repo/src/pages/get-started.mdx",
    "repo/src/types/options.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
