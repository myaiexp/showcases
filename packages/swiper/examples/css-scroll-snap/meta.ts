// swiper example: CSS Scroll Snap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "CSS Scroll Snap",
  summary:
    "cssMode: true makes the wrapper a native scroll container with CSS Scroll Snap: the browser scrolls and snaps, and navigation and pagination still drive it through scrollLeft.",
  section: "Parameters",
  tags: ["cssMode", "navigation", "pagination", "wrapperEl"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/pages/swiper-api.mdx",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
