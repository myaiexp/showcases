// swiper example: Swiper Element Props And initialize()
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swiper Element Props And initialize()",
  summary:
    "With init=\"false\" the element waits. Assign breakpoints and an on handler as properties, call initialize(), and the container-based breakpoints respond to the width of the box.",
  section: "Swiper Element",
  tags: ["init", "initialize()", "Object.assign", "breakpoints", "breakpointsBase", "on"],
  docs: [
    "repo/src/pages/element.mdx",
    "repo/src/swiper-element.ts",
    "repo/src/components-shared/get-element-params.ts",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
