// swiper example: Navigation CSS Variables
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Navigation CSS Variables",
  summary: "The arrows are styled by --swiper-navigation-size, -top-offset, -sides-offset and -color. Set them on the slider element and every arrow inside follows, no selector overrides needed.",
  section: "Navigation",
  tags: ["navigation","--swiper-navigation-size","--swiper-navigation-sides-offset","--swiper-navigation-top-offset","--swiper-navigation-color"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/navigation/navigation.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
