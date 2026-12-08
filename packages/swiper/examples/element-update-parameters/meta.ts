// swiper example: Swiper Element Updating Parameters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swiper Element Updating Parameters",
  summary:
    "On a running <swiper-container>, change a parameter with setAttribute or by setting the element property: the element hands the change to the Swiper instance, which re-lays out the slides.",
  section: "Swiper Element",
  tags: ["setAttribute", "slidesPerView", "spaceBetween", "speed", "attributeChangedCallback"],
  docs: [
    "repo/src/pages/element.mdx",
    "repo/src/swiper-element.ts",
    "repo/src/components-shared/update-swiper.ts",
    "repo/src/components-shared/get-changed-params.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
