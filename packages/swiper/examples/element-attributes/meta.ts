// swiper example: Swiper Element With Attributes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swiper Element With Attributes",
  summary:
    "register() defines <swiper-container> and <swiper-slide>. Parameters are kebab-case attributes, and object parameters are key-subkey attributes such as pagination-clickable.",
  section: "Swiper Element",
  tags: ["register", "swiper-container", "swiper-slide", "slides-per-view", "pagination-clickable", "autoplay-delay"],
  docs: [
    "repo/src/pages/element.mdx",
    "repo/src/swiper-element.ts",
    "repo/src/components-shared/get-element-params.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
