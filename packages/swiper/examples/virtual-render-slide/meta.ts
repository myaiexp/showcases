// swiper example: Virtual renderSlide And Cache
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Virtual renderSlide And Cache",
  summary:
    "renderSlide turns each item of virtual.slides into a slide element, here a picture card built from an object. With cache on, a slide that scrolls out and back is reused rather than rendered again; the counter shows the difference.",
  section: "Virtual Slides",
  tags: ["virtual.renderSlide", "virtual.cache", "virtual.slides", "swiper.virtual.cache"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/virtual/virtual.ts",
    "repo/src/modules/virtual/virtual.css",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
