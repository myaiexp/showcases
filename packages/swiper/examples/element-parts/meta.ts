// swiper example: Swiper Element ::part Styling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swiper Element ::part Styling",
  summary:
    "The shadow DOM exposes named parts: container, wrapper, button-prev, button-next, pagination, bullet, bullet-active and scrollbar. Page CSS restyles them with swiper-container::part(...) and a theme class.",
  section: "Swiper Element",
  tags: ["::part", "bullet-active", "button-next", "pagination", "scrollbar", "navigation"],
  docs: [
    "repo/src/pages/element.mdx",
    "repo/src/swiper-element.ts",
    "repo/src/components-shared/get-element-params.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
