// swiper example: Scrollbar Auto Hide
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Scrollbar Auto Hide",
  summary: "With hide: true the scrollbar is invisible until the slider moves, then fades out again a moment after you let go. It is chosen at creation, so the toggle rebuilds the slider.",
  section: "Scrollbar",
  tags: ["scrollbar","hide","lockClass","dragClass"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/scrollbar/scrollbar.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
