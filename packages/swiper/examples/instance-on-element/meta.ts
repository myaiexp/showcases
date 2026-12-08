// swiper example: Instance on the Element
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Instance on the Element",
  summary:
    "After initialisation Swiper stores its instance on the container element, so code elsewhere can call document.querySelector('.swiper').swiper.slideNext() without holding the variable.",
  section: "Getting Started",
  tags: ["el.swiper", "slideNext", "slidePrev", "activeIndex"],
  docs: [
    "repo/src/pages/swiper-api.mdx",
    "repo/src/core/core.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
