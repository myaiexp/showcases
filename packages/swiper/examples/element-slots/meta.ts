// swiper example: Swiper Element Slots
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swiper Element Slots",
  summary:
    "container-start and container-end slots place your own elements before and after the wrapper, and slot=\"slide-N\" gives slide content to slides the element creates itself.",
  section: "Swiper Element",
  tags: ["container-start", "container-end", "slide-N", "slot", "swiper-slide"],
  docs: [
    "repo/src/pages/element.mdx",
    "repo/src/swiper-element.ts",
    "repo/src/pages/blog/slide-slots-in-v10-1-0.mdx",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
