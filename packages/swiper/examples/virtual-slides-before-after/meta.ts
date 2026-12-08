// swiper example: Virtual addSlidesBefore And After
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Virtual addSlidesBefore And After",
  summary:
    "addSlidesBefore and addSlidesAfter widen the window of pre-rendered slides around the active one, trading DOM size for fewer renders while dragging. The readout shows the rendered range.",
  section: "Virtual Slides",
  tags: ["virtual.addSlidesBefore", "virtual.addSlidesAfter", "virtual.cache", "swiper.virtual.from", "swiper.virtual.to"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/modules/virtual/virtual.ts",
    "repo/src/modules/virtual/virtual.css",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
