// swiper example: Zoom Double Tap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Zoom Double Tap",
  summary: "Wrap an image in a swiper-zoom-container and enable zoom. A double click or double tap toggles between 1x and maxRatio, a pinch zooms continuously, and the zoomChange event reports every change in scale.",
  section: "Zoom",
  tags: ["zoom","maxRatio","minRatio","toggle","zoomChange","scale"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/zoom/zoom.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
