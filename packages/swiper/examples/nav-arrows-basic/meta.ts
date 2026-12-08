// swiper example: Navigation Arrows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Navigation Arrows",
  summary: "The Navigation module wires two elements to slidePrev and slideNext. At the first and last slide the matching arrow gets the swiper-button-disabled class and dims.",
  section: "Navigation",
  tags: ["navigation","nextEl","prevEl","isBeginning","isEnd","slideChange"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/navigation/navigation.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
