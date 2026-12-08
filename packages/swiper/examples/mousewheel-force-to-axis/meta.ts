// swiper example: Mousewheel Force to Axis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mousewheel Force to Axis",
  summary: "A horizontal slider normally reacts to vertical wheel movement too. With forceToAxis true only horizontal movement (a trackpad swipe or shift-wheel) counts, and the vertical wheel is left to scroll the page. Counters show what the slider did with each event.",
  section: "Mousewheel Control",
  tags: ["mousewheel","forceToAxis","direction"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/mousewheel/mousewheel.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
