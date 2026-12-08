// swiper example: Zoom Custom Target and Ratio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Zoom Custom Target and Ratio",
  summary: "Zoom normally expects an img, picture or canvas. Any other element can be zoomed if it has the swiper-zoom-target class, and data-swiper-zoom on the container overrides maxRatio for that slide alone.",
  section: "Zoom",
  tags: ["zoom","swiper-zoom-target","data-swiper-zoom","maxRatio","zoomChange"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/zoom/zoom.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
