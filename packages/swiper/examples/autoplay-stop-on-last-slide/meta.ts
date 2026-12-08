// swiper example: Autoplay Stop on Last Slide
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Autoplay Stop on Last Slide",
  summary: "Without loop, autoplay normally jumps back to the first slide after the last. With stopOnLastSlide it stops there instead and fires autoplayStop. The option is read at every step.",
  section: "Autoplay",
  tags: ["autoplay","stopOnLastSlide","autoplayStop","autoplayStart","start"],
  docs: ["repo/src/pages/swiper-api.mdx","repo/src/modules/autoplay/autoplay.ts"],
  provenance: 'pure',
  added: '2026-12-08',
});
