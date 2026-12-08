// swiper example: Swiper Element injectStyles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swiper Element injectStyles",
  summary:
    "The element's slider lives in a shadow root, which page CSS cannot reach. injectStyles adds your own CSS strings inside it, including :host() rules that react to classes on the element.",
  section: "Swiper Element",
  tags: ["injectStyles", "init", ":host()", "shadow DOM", "initialize()"],
  docs: [
    "repo/src/pages/element.mdx",
    "repo/src/swiper-element.ts",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
