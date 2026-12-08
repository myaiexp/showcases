// swiper example: Swiper Element JSON Attributes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swiper Element JSON Attributes",
  summary:
    "Attributes that look like JSON are parsed, so a whole parameter object fits in one attribute: breakpoints, pagination, autoplay or coverflow-effect. A select swaps between two attribute sets.",
  section: "Swiper Element",
  tags: ["breakpoints", "pagination", "autoplay", "coverflow-effect", "effect", "JSON.parse"],
  docs: [
    "repo/src/pages/element.mdx",
    "repo/src/swiper-element.ts",
    "repo/src/components-shared/get-element-params.ts",
    "repo/src/modules/effect-coverflow/effect-coverflow.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
