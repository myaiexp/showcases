// swiper example: Hash Navigation Links
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Hash Navigation Links",
  summary:
    "Give each slide a data-hash and hashNavigation keeps the URL hash on the active slide. With watchState, setting the hash from outside (a link, the Back button) moves the slider. It runs in an iframe page of its own, so the gallery URL is untouched.",
  section: "Hash Navigation",
  tags: ["hashNavigation", "hashNavigation.watchState", "data-hash", "hashSet", "hashChange"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/hash-navigation/hash-navigation.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
