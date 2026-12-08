// swiper example: Thumbs Gallery
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Thumbs Gallery",
  summary: "The Thumbs module links a main slider to a second Swiper holding small pictures. Clicking a thumbnail moves the main slider, and the active thumbnail gets swiper-slide-thumb-active. The thumbs slider needs watchSlidesProgress, which the module turns on.",
  section: "Thumbs",
  tags: ["thumbs","swiper","slideThumbActiveClass","watchSlidesProgress","freeMode"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/thumbs/thumbs.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
