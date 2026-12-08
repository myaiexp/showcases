// swiper example: Scrollbar Vertical and Drag Size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Scrollbar Vertical and Drag Size",
  summary: "In a vertical slider the scrollbar runs down the right edge. dragSize 'auto' sizes the thumb to the visible share of the slides; a number fixes it. The slider rebuilds when dragSize changes.",
  section: "Scrollbar",
  tags: ["scrollbar","dragSize","direction","draggable","--swiper-scrollbar-size","--swiper-scrollbar-sides-offset"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/scrollbar/scrollbar.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
