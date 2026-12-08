// swiper example: Hash Navigation Replace State
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Hash Navigation Replace State",
  summary:
    "hashNavigation.replaceState swaps the URL hash in place instead of pushing a history entry per slide. A toggle compares the two and the readout counts the entries the slider added.",
  section: "Hash Navigation",
  tags: ["hashNavigation.replaceState", "hashNavigation.watchState", "hashSet"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/hash-navigation/hash-navigation.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
