// swiper example: Virtual Slides Already In The DOM
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Virtual Slides Already In The DOM",
  summary:
    "Slides written into the page as ordinary .swiper-slide elements can be made virtual with just virtual: { enabled: true }. On init Swiper takes them out of the DOM, caches them and puts back only the ones needed.",
  section: "Virtual Slides",
  tags: ["virtual.enabled", "virtual.cache", "swiper.slides"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/virtual/virtual.ts",
    "repo/src/modules/virtual/virtual.css",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
