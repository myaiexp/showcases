// swiper example: Mousewheel Invert
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mousewheel Invert",
  summary: "In the normal mode one wheel movement changes one slide: scrolling down goes to the next slide. With invert true the same movement goes the other way. The setting is read on every wheel event.",
  section: "Mousewheel Control",
  tags: ["mousewheel","invert","loop"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/mousewheel/mousewheel.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
